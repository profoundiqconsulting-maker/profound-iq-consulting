"""Structured logging for the AI tutor backend.

Outputs JSON-formatted log records so they can be ingested by log
aggregators (Datadog, CloudWatch, Loki, etc.) without custom parsers.
Sensitive fields are scrubbed before serialization.
"""

import json
import logging
import sys
from typing import Any


class JsonFormatter(logging.Formatter):
    """Emit log records as single-line JSON."""

    def format(self, record: logging.LogRecord) -> str:
        payload: dict[str, Any] = {
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        if record.created:
            import datetime

            payload["timestamp"] = datetime.datetime.fromtimestamp(
                record.created, tz=datetime.timezone.utc
            ).isoformat()
        if record.exc_info:
            payload["exc_info"] = self.formatException(record.exc_info)
        # Carry over any structured extras attached via logging.bind / extra=.
        for key, value in record.__dict__.items():
            if key not in {
                "name",
                "msg",
                "args",
                "levelname",
                "levelno",
                "pathname",
                "filename",
                "module",
                "exc_info",
                "exc_text",
                "stack_info",
                "lineno",
                "funcName",
                "created",
                "msecs",
                "relativeCreated",
                "thread",
                "threadName",
                "processName",
                "process",
                "getMessage",
            }:
                payload[key] = value
        return json.dumps(payload, default=str)


def _scrub(value: Any) -> Any:
    """Redact likely-secret strings before logging."""
    if isinstance(value, str):
        lowered = value.lower()
        if any(token in lowered for token in ("api_key", "secret", "password", "token")):
            return "***REDACTED***"
    return value


class ScrubbingAdapter(logging.LoggerAdapter):
    """Scrubs secrets from `extra` kwargs."""

    def process(self, msg: str, kwargs: dict[str, Any]) -> tuple[str, dict[str, Any]]:
        extra = kwargs.get("extra", {})
        kwargs["extra"] = {k: _scrub(v) for k, v in extra.items()}
        return msg, kwargs


def configure_logging(level: int = logging.INFO) -> None:
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(JsonFormatter())
    root = logging.getLogger()
    root.handlers = [handler]
    root.setLevel(level)


def get_logger(name: str) -> ScrubbingAdapter:
    return ScrubbingAdapter(logging.getLogger(name), {})
