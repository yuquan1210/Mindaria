import argparse
import errno
from pathlib import Path

import yaml
from filelock import Timeout

from scripts.utils import (
    load_config,
    get_process_lock,
    setup_logging,
    migrate_legacy_analysis_state,
)


def _serve(config, logger):
    from scripts.serve import start_server

    try:
        start_server(config, open_browser=True)
    except OSError as exc:
        if exc.errno != errno.EADDRINUSE:
            raise
        logger.error("端口 %s 已被占用。请停止原服务或修改 config.yml 的 dashboard_port，再运行 python run.py --dashboard。",
                     config.get("dashboard_port", 8765))
        raise SystemExit(1) from exc


def main():
    parser = argparse.ArgumentParser(description="Mindaria · 本地笔记分析与浏览。分析会向配置的模型发送数据，可能产生费用。")
    parser.add_argument("--analyze", action="store_true",
                        help="执行全部 AI 分析（处理新笔记 + 生成 dashboard 数据），不启动服务")
    parser.add_argument("--dashboard", action="store_true",
                        help="只启动 dashboard 服务并打开浏览器，不做任何分析")
    parser.add_argument("--reset-world", action="store_true",
                        help="清空像素世界的场景状态和历史，供下一次分析重新生成")
    parser.add_argument("--rebuild", action="store_true",
                        help="清空分析结果（含像素世界状态），从头重新分析")
    parser.add_argument("--dry-run", action="store_true",
                        help="调用真实模型，可能计费。仅记录日志，不保存分析结果、不启动服务")
    parser.add_argument("--refresh-note", metavar="FILENAME",
                        help="仅刷新指定原笔记的单文件产物和 Dashboard 笔记数据")
    parser.add_argument("--summarize-url", nargs=2, metavar=("FILENAME", "URL"),
                        help="为指定原笔记中的一个网页生成摘要，写入单文件产物")
    args = parser.parse_args()

    if args.reset_world and any((args.analyze, args.dashboard, args.rebuild, args.dry_run,
                                 args.refresh_note is not None, args.summarize_url)):
        parser.error("--reset-world 只能单独使用")
    if args.refresh_note is not None and (args.dashboard or args.rebuild):
        parser.error("--refresh-note 不能与 --dashboard / --rebuild 同时使用")
    if args.summarize_url and (args.analyze or args.dashboard or args.rebuild or args.refresh_note):
        parser.error("--summarize-url 只能单独使用或与 --dry-run 同时使用")
    if args.dashboard and (args.dry_run or args.analyze):
        parser.error("--dashboard 不能与 --dry-run / --analyze 同时使用")
    if args.rebuild and args.dry_run:
        parser.error("--rebuild 会删除文件，不能与 --dry-run 同时使用")
    if args.rebuild and args.dashboard:
        parser.error("--rebuild 会做全部分析，不能与 --dashboard 同时使用")

    try:
        config = load_config()
    except FileNotFoundError:
        parser.error("找不到 config.yml，请在 mindraft 项目根目录运行")
    except yaml.YAMLError:
        parser.error("config.yml 格式错误，请检查缩进和引号")
    if not isinstance(config.get("notes_vault_path"), str) or not config["notes_vault_path"].strip():
        parser.error("请在 config.yml 中设置 notes_vault_path")
    vault = Path(config["notes_vault_path"]).expanduser()
    has_raw = (vault / "raw_notes").is_dir()
    if any((vault / folder).is_symlink() for folder in ("ai_notes", ".mindraft")):
        parser.error("ai_notes 和 .mindraft 必须是库内的实际目录，请检查符号链接")

    # Display-only mode must not migrate or change analysis state.
    if args.dashboard:
        logger = setup_logging(config)
        if not has_raw:
            logger.warning("找不到 raw_notes/，请检查 config.yml 的 notes_vault_path。可先浏览离线示例。")
        _serve(config, logger)
        return

    if not has_raw:
        parser.error("找不到 raw_notes/。请检查 config.yml 的 notes_vault_path，或先在库内创建 raw_notes/。")
    if not args.reset_world and not args.summarize_url:
        from scripts.llm_factory import validate_provider

        try:
            validate_provider(config)
        except ValueError as exc:
            parser.error(str(exc))

    lock = get_process_lock()
    try:
        with lock:
            # Acquire before every mutation, including rebuild, migration and logs.
            removed = []
            if args.rebuild:
                from scripts.utils import reset_analysis_state

                removed = reset_analysis_state(config)
            logger = setup_logging(config)
            logger.info("Mindaria 启动 | dry_run=%s", args.dry_run)
            if args.reset_world:
                from scripts.utils import reset_world_state

                reset_world_state(config)
                logger.info("像素世界已重置，下次分析将根据现有记忆生成新场景")
                return
            if args.summarize_url:
                from scripts.url_summaries import summarize_url

                try:
                    summarize_url(config, *args.summarize_url, dry_run=args.dry_run)
                except (ValueError, OSError) as exc:
                    logger.error("%s", exc)
                    raise SystemExit(1) from exc
                return
            if args.refresh_note is not None:
                from scripts.analyze import export_note_data
                from scripts.process_notes import NoteRefreshError, refresh_note
                from scripts.related_notes import refresh_obsidian_links

                try:
                    memory = refresh_note(config, args.refresh_note, dry_run=args.dry_run)
                    if not args.dry_run:
                        refresh_obsidian_links(config)
                        export_note_data(config, memory)
                except (NoteRefreshError, OSError) as exc:
                    logger.error("%s", exc)
                    raise SystemExit(1) from exc
                return
            if not args.dry_run:
                migrate_legacy_analysis_state(config)
            for path in removed:
                logger.info("--rebuild：已清空 %s", path)

            from scripts.process_notes import process_new_notes
            from scripts.analyze import generate_dashboard_data
            from scripts.related_notes import generate_related_notes
            from scripts.scene import generate_scene

            logger.info("分析可能向 %s 发送笔记和记忆并产生费用。需要中断时按 Ctrl+C，重跑可继续。", config["llm_provider"])
            memory = process_new_notes(config, dry_run=args.dry_run)
            generate_dashboard_data(config, dry_run=args.dry_run, memory=memory)
            generate_related_notes(config, dry_run=args.dry_run)
            generate_scene(config, memory, dry_run=args.dry_run)
            if args.dry_run:
                logger.info("Dry-run 完成")
                return
    except Timeout:
        import logging

        logging.getLogger("mindraft").error("另一个 Mindaria 实例正在运行，请等待其完成后再试")
        raise SystemExit(1)

    # --analyze：只做 AI 分析，不启动服务
    if args.analyze:
        return

    # 默认：完整流程，分析完成后启动 dashboard 服务并打开浏览器
    # 注意：服务在进程锁之外启动，避免服务运行期间长期占用 .mindraft.lock
    _serve(config, logger)


if __name__ == "__main__":
    main()
