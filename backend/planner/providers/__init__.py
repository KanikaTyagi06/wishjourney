import logging
import os

from ..schema import PlanRequest, ProviderError, normalize_plan
from . import mock

logger = logging.getLogger(__name__)


def generate_plan(request: PlanRequest) -> tuple[dict, str, bool]:
    name = os.getenv("PLANNER_PROVIDER", "mock").strip().lower()

    if name == "groq":
        try:
            from . import groq_provider

            raw = groq_provider.generate(request)
            return normalize_plan(raw), "groq", False
        except (ProviderError, ValueError) as exc:
            logger.warning("Planner provider failed, using the mock instead: %s", exc)
            return normalize_plan(mock.generate(request)), "mock", True

    return normalize_plan(mock.generate(request)), "mock", False