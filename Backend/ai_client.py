import os
import httpx

from models import AIResponse


N8N_WEBHOOK_URL = os.getenv(
    "N8N_WEBHOOK_URL",
    "https://shsabrina23.app.n8n.cloud/webhook/sar-draft"
)


async def send_to_ai(payload: dict) -> AIResponse:
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                N8N_WEBHOOK_URL,
                json=payload
            )

            response.raise_for_status()

    except httpx.TimeoutException:
        raise RuntimeError(
            "Sentinel AI service timed out."
        )

    except httpx.HTTPStatusError as exc:
        raise RuntimeError(
            f"Sentinel AI service returned HTTP "
            f"{exc.response.status_code}."
        )

    except httpx.RequestError:
        raise RuntimeError(
            "Sentinel could not reach the AI service."
        )

    try:
        data = response.json()
    except ValueError:
        raise RuntimeError(
            "Sentinel AI service returned invalid JSON."
        )

    try:
        return AIResponse.model_validate(data)
    except Exception as exc:
        raise RuntimeError(
            f"Sentinel AI returned an invalid response: {exc}"
        )