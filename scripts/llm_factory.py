from scripts.llm.base import BaseLLM
from scripts.llm.kimi import KimiLLM
from scripts.llm.openai import OpenAILLM
from scripts.llm.deepseek import DeepSeekLLM


def validate_provider(config: dict) -> None:
    provider = config.get("llm_provider")
    if provider not in ("kimi", "openai", "deepseek", "anthropic"):
        raise ValueError("请在 config.yml 中设置有效的 llm_provider")
    keys = config.get("api_keys")
    key = keys.get(provider) if isinstance(keys, dict) else None
    if (not isinstance(key, str) or not key.strip() or "${" in key
            or key.strip() == f"your_{provider}_api_key_here"):
        raise ValueError(f"请在当前终端加载 {provider.upper()}_API_KEY 后重试。仅浏览可运行 python run.py --dashboard。")


def get_llm(config: dict) -> BaseLLM:
    """根据 config 中的 llm_provider 创建对应的 LLM 实现。"""
    validate_provider(config)
    provider = config["llm_provider"]
    match provider:
        case "kimi":
            return KimiLLM(config)
        case "openai":
            return OpenAILLM(config)
        case "deepseek":
            return DeepSeekLLM(config)
        case "anthropic":
            # 延迟导入 AnthropicLLM，避免未安装 anthropic 包时崩溃
            from scripts.llm.anthropic import AnthropicLLM
            return AnthropicLLM(config)
        case _:
            raise ValueError(f"未知的 LLM provider: {provider}")
