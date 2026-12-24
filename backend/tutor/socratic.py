from __future__ import annotations

import random

import httpx
from django.conf import settings


def _local_questions(mandate: str, stakeholders: list, impediments: list) -> list[str]:
    who = stakeholders[0] if stakeholders else "your primary stakeholders"
    barrier = impediments[0] if impediments else "resource constraints"
    mission = mandate or "your community mission"
    bank = [
        f"If transport logistics fail in your primary district during the rainy season, how do you sustain {mission}?",
        f"Address {who} who prefer paper records over digital monitoring. What do you say in two minutes?",
        f"Defend allocating 40% of capital to frontline facilitator training rather than hardware, given {barrier}.",
        f"A donor asks for a 90-day proof point. Which operational metric validates progress on {mission}?",
        f"Month six funding is short. You claimed community alignment. How do you close the gap without pausing services?",
        f"What would you refuse to compromise on if {who} demanded a faster, cheaper rollout?",
    ]
    random.shuffle(bank)
    return bank


def generate_question(profile: dict, history: list[str] | None = None) -> dict:
    mandate = (profile or {}).get("mandate") or ""
    stakeholders = (profile or {}).get("stakeholders") or []
    impediments = (profile or {}).get("impediments") or []
    questions = _local_questions(mandate, stakeholders, impediments)

    if settings.OPENAI_API_KEY:
        try:
            prompt = (
                "Generate one high-stakes impromptu speaking prompt (60-120 seconds) "
                "for a mission-oriented leader. Socratic, specific, no preface.\n"
                f"Mission: {mandate}\nStakeholders: {stakeholders}\nBarriers: {impediments}\n"
                f"Recent: {history or []}"
            )
            resp = httpx.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
                json={
                    "model": settings.OPENAI_MODEL,
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": 0.8,
                },
                timeout=20,
            )
            resp.raise_for_status()
            text = resp.json()["choices"][0]["message"]["content"].strip()
            return {"question": text, "source": "model"}
        except Exception:
            pass
    return {"question": questions[0], "source": "local"}


def score_argument(transcript: str, question: str) -> dict:
    text = (transcript or "").strip()
    words = text.split()
    length = len(words)
    specifics = sum(ch.isdigit() for ch in text)
    markers = ["because", "therefore", "stakeholder", "risk", "metric", "if", "car", "parce"]
    substance = min(100, 20 + min(length, 180) / 2 + specifics * 4 + 8 * sum(m in text.lower() for m in markers))
    evasion = 15 if length < 40 else 0
    return {
        "coherence": round(max(0, substance - evasion), 1),
        "factual_support": round(min(100, 30 + specifics * 8 + min(length, 80) * 0.4), 1),
        "stakeholder_empathy": 70 if any(w in text.lower() for w in ["community", "abaturage", "council", "donor"]) else 45,
        "risk_awareness": 75 if any(w in text.lower() for w in ["risk", "rain", "funding", "if"]) else 40,
        "rebuttal_resilience": 60 if length > 80 else 40,
        "notes": "Heuristic scorecard used when no model key is configured." if not settings.OPENAI_API_KEY else "Scored locally; model used for questions when available.",
    }


def followups(transcript: str, question: str) -> list[str]:
    text = (transcript or "").lower()
    probes = []
    if "funding" not in text and "budget" not in text and len(text.split()) < 80:
        probes.append("That claim is broad. What specific operational metric validates it in month six?")
    if "funding" not in text and "budget" not in text and "funding" not in question.lower():
        probes.append("You did not address funding shortfalls. How do you resolve that gap without pausing frontline work?")
    if "stakeholder" not in text and "community" not in text and "council" not in text:
        probes.append("Who must you persuade first, and what objection will they raise?")
    return probes[:2]
