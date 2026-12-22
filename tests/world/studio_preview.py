"""Local presentation-only preview. No live vault, config file or provider required."""
import argparse
import json
import shutil
from http.server import ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import Mock, patch

from scripts.analyze import _build_roadmap, vault_id
from scripts.note_sections import write_section_note, write_url_summary
from scripts.recent_notes import build_recent_notes
from scripts.related_notes import generate_related_notes
from scripts.serve import make_handler
from scripts.utils import safe_write_json

ROOT = Path(__file__).resolve().parents[2]
VAULTS = ROOT / 'tests/fixtures/vaults'


def prepare(root, scenario):
    dashboard, vault = root / 'dashboard', root / 'vault'
    shutil.copytree(ROOT / 'dashboard', dashboard, ignore=shutil.ignore_patterns('data'))
    fixture = 'everyday-mixed' if scenario == 'rediscovery' else scenario
    shutil.copytree(VAULTS / fixture, vault)
    data = dashboard / 'data'
    data.mkdir()
    if scenario == 'empty':
        return dashboard, vault
    if scenario == 'seeded-history':
        memory = json.loads((vault / '.mindraft/memory.json').read_text())
        date = '2025-04-28T18:00:00'
        profile = '你喜欢把修理桌旁的经验记下来，也留心第一次来的人能不能自己完成下一步。'
        insight = '一张工具借还表，也能给第一次参加修理活动的人多一点把握。'
        tags = memory.get('tag_candidates', {})
    else:
        date = '2025-03-06T20:12:00'
        files = sorted((vault / 'raw_notes').glob('*.md'))
        memory = {'meta': {'processed_notes': [path.name for path in files]}}
        titles = ['花圃里的一小时', '报名表的第一次试用', '和邻居一起修台灯', '报名之后，能取消吗？']
        categories = ['life/园艺', 'work/活动报名', 'growth/动手练习', 'work/活动报名']
        for path, title, category in zip(files, titles, categories, strict=True):
            words = path.read_text().strip()
            fragments = [dict(title=title, category=category, summary=words.split('。')[0] + '。',
                              rewritten_content=words)]
            if path == files[-1]:
                fragments.append(dict(title='把清单留在家里', category='wellbeing/散步',
                                      summary='先写下明天要做的事，再出门。',
                                      rewritten_content='出门前写好明天的清单。散完步回来，没有再打开电脑。'))
                fragments.reverse()
            target = write_section_note(vault, path.name, fragments, previous={'processed_at': date})
        write_url_summary(target, '> [报名须知](<https://example.org/>)\n> 示例活动允许参与者自行取消报名。')

        def evaluate(system, user):
            payload = json.loads(user)
            links = []
            for number, pair in payload['pairs'].items():
                items = [payload['sections'][str(i)] for i in pair]
                if all('报名' in item['lines'].get('3', '') for item in items):
                    links.append(dict(pair=int(number), reason='同一份报名表，从手机试填到确认取消入口。',
                                      evidence=[3, 3]))
            return {'links': links}

        model = Mock()
        model.chat_json.side_effect = evaluate
        with patch('scripts.related_notes.get_llm', return_value=model):
            generate_related_notes({'notes_vault_path': str(vault)})
        profile = ('你似乎很在意，别人能不能安心地迈出第一步。\n'
                   '做报名表时，你把日期和地点往前挪。有人犹豫，你又回去问他们担心什么。\n'
                   '修台灯的时候，你也在想，怎么让邻居下次可以自己试试。')
        insight = '你开始先问一句，别人到底在哪一步犹豫了。'
        tags = {'散步': {'count': 3, 'status': 'active'}, '报名表': {'count': 1, 'status': 'pending'}}
        shutil.copy(dashboard / 'fixtures/studio-furnished-v1.json', data / 'scene.json')
        safe_write_json(vault / '.mindraft/scene_state.json', {'scene': json.loads((data / 'scene.json').read_text())})
    if scenario == 'rediscovery':
        # Complete a six-note timeline in generated output only.
        for day, title, words in [('07', '沿河走', '傍晚沿河走到旧桥。'), ('08', '走过小巷', '散步时发现了一家旧书店。')]:
            name = f'2025-03-{day}.md'
            date = f'2025-03-{day}T20:12:00'
            write_section_note(vault, name, [dict(title=title, category='wellbeing/散步',
                               summary=words, rewritten_content=words)], previous={'processed_at': date})
            memory['meta']['processed_notes'].append(name)
    recent = build_recent_notes(memory, vault / 'ai_notes', vault / '.mindraft/ai_note_index.json', dry_run=True)
    for name, item in {
        'config': {'dashboard_title': 'Mindraft'},
        'profile': {'mbti_description': profile, 'generated_at': date},
        'roadmap': _build_roadmap(memory),
        'recent_notes': recent,
        'stats': {'generated_at': date, 'total_notes': len(memory['meta']['processed_notes'])},
        'summaries': {'generated_at': date, 'daily_insight': insight, 'tag_candidates': tags,
                      'domain_summaries': {} if scenario == 'seeded-history' else {
                          'work': '试填报名表时，你会留意第一次使用的人在哪里停下。',
                          'growth': '修好一盏台灯后，你记下了怎样解释判断过程。',
                          'life': '周六去社区花圃帮忙，只给自己留出一小时。',
                          'wellbeing': '写好明天的清单，散步时就能放下白天的事。',
                          'identity': '你愿意分享方法，也希望给别人独立尝试的空间。'}},
    }.items():
        safe_write_json(data / f'{name}.json', {**item, 'vault_id': vault_id({'notes_vault_path': vault})})
    return dashboard, vault


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--scenario', default='everyday-mixed', choices=['everyday-mixed', 'seeded-history', 'empty', 'rediscovery'])
    parser.add_argument('--port', type=int, default=0)
    args = parser.parse_args()
    with TemporaryDirectory() as folder:
        dashboard, vault = prepare(Path(folder), args.scenario)
        handler = make_handler({'notes_vault_path': str(vault)}, dashboard)
        with ThreadingHTTPServer(('127.0.0.1', args.port), handler) as server:
            print(f'http://127.0.0.1:{server.server_port}/', flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass


if __name__ == '__main__':
    main()
