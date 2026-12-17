from functools import cache

import httpx


@cache  # load prices once per process, not on every call
def get_prices(model_id: str) -> tuple[float, float]:
    """Return USD price per token (input, output) from OpenRouter."""
    try:
        data = httpx.get("https://openrouter.ai/api/v1/models", timeout=10).json()["data"]
    except httpx.HTTPError:
        return 0.0, 0.0
    for m in data:
        if m["id"] == model_id:
            return float(m["pricing"]["prompt"]), float(m["pricing"]["completion"])
    return 0.0, 0.0


def calc_cost(
    prompt_tokens: int, completion_tokens: int, price_in: float, price_out: float
) -> float:
    """Cost in USD. Completion tokens include reasoning tokens."""
    return prompt_tokens * price_in + completion_tokens * price_out
