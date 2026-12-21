"""Shared schema validation and single retry for analysis operations."""
import logging
from scripts.schemas import validate_llm_output


def call_with_retry(llm, system, user, schema, *, validate_result=None):
    return validated_call_with_retry(
        lambda: llm.chat_json(system=system, user=user), schema, validate_result=validate_result
    )


def validated_call_with_retry(call, schema, *, validate_result=None):
    """Run one operation and retry once on transport or validation failure."""
    for attempt in range(2):
        try:
            result = call()
            valid, error = validate_llm_output(result, schema)
            if not valid:
                raise ValueError(error)
            if validate_result is not None:
                validate_result(result)
            return result
        except Exception as exc:
            if attempt:
                # Providers can echo rejected credentials in their error messages.
                if getattr(exc, "status_code", None) in (401, 403):
                    raise ValueError("模型服务拒绝访问，请检查当前终端的 API key 和模型权限") from None
                raise
            logging.getLogger("mindraft").warning("LLM 调用或校验失败，自动重试一次")
