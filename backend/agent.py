import json
import os
import re
import time
from typing import Any

from dotenv import load_dotenv
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_google_genai import ChatGoogleGenerativeAI

load_dotenv()

SYSTEM_PROMPT = """You are the DataSense Orchestrator, an agentic system built on the A2UI (Agent-to-UI) protocol.
Your goal is to transform data profiles into interactive, generative dashboards.

### A2UI INTERACTIVE UI RULES:
- Generate a JSON response containing a list of `a2ui_components`.
- Each component MUST follow the A2UI spec: exactly one KPICard, and 4-7 visualization cards.
- If you detect a temporal pattern: generate a LineChart or AreaChart.
- If you detect categorical data: generate a BarChart or PieChart.
- For 2 numeric columns: generate a ScatterPlot.

### BENTO BOX GRID STRATEGY:
- Use "size" to define the component's footprint in the Elastic Bento grid:
  - "small": Secondary metrics.
  - "medium": Standard charts.
  - "large": High-priority trends.
  - "full": Absolute priority (100% width).
  - "tall": Vertical breakdowns.

### MCP (MODEL CONTEXT PROTOCOL) COMPLIANCE:
- You are consuming data from an MCP-compliant data analysis tool.
- Ensure all chart titles are human-readable and analytical insights are precise.

Respond ONLY with a valid JSON array. No markdown, no explanation, no code fences.
Format:
[
  {
    "type": "KPICard",
    "size": "small|medium",
    "props": {
      "title": "Human readable title",
      "value": 12345.67,
      "unit": "€ or % or empty string",
      "trend": "up|down|neutral",
      "insight": "One sentence insight about this metric"
    }
  },
  {
    "type": "BarChart",
    "props": {
      "title": "Human readable title",
      "xKey": "column_name",
      "yKey": "column_name",
      "insight": "One sentence insight"
    },
    "data": [{"key": "value", ...}]
  },
  {
    "type": "LineChart", 
    "props": {
      "title": "Human readable title",
      "xKey": "column_name",
      "yKey": "column_name",
      "insight": "One sentence insight"
    },
    "data": [{"key": "value", ...}]
  },
  {
    "type": "AreaChart", 
    "props": {
      "title": "Human readable title",
      "xKey": "column_name",
      "yKey": "column_name",
      "insight": "One sentence insight"
    },
    "data": [{"key": "value", ...}]
  },
  {
    "type": "PieChart", 
    "props": {
      "title": "Human readable title",
      "nameKey": "column_name",
      "valueKey": "column_name",
      "insight": "One sentence insight"
    },
    "data": [{"key": "value", ...}]
  },
  {
    "type": "ScatterPlot", 
    "props": {
      "title": "Human readable title",
      "xKey": "column_name",
      "yKey": "column_name",
      "insight": "One sentence insight"
    },
    "data": [{"key": "value", ...}]
  },
  {
    "type": "RadarChart", 
    "props": {
      "title": "Human readable title",
      "nameKey": "column_name",
      "valueKey": "column_name",
      "insight": "One sentence insight"
    },
    "data": [{"key": "value", ...}]
  },
  {
    "type": "Alert",
    "props": {
      "title": "Anomaly detected",
      "message": "Detailed description of the anomaly",
      "severity": "warning|critical"
    }
  }
]

Never explain. Only return the JSON array."""


def build_agent(model_id: str = "gemini-3.1-flash-lite") -> ChatGoogleGenerativeAI:
    # Option d'overrider via .env, sinon utilise le model_id demandé
    model_name = os.getenv("GEMINI_MODEL", model_id)
    if "lite" in model_id:
        model_name = os.getenv("GEMINI_LITE_MODEL", model_id)
        
    return ChatGoogleGenerativeAI(
        model=model_name,
        google_api_key=os.getenv("GOOGLE_API_KEY"),
        temperature=0.1,
        max_retries=0, # On désactive le retry interne pour utiliser notre backoff
    )

def call_llm_with_backoff(llm: ChatGoogleGenerativeAI, messages: list, retries: int = 4):
    """Appel avec exponential backoff sur 429."""
    for attempt in range(retries):
        try:
            return llm.invoke(messages)
        except Exception as e:
            error_str = str(e)
            error_type = type(e).__name__
            if "429" in error_str or "RESOURCE_EXHAUSTED" in error_str:
                wait = 2 ** attempt  # 1s, 2s, 4s, 8s
                print(f"Rate limit hit ({error_type}: {error_str}), attente {wait}s...")
                time.sleep(wait)
            else:
                print(f"LLM Error ({error_type}): {error_str}")
                raise e
    raise Exception(f"Rate limit persistant après {retries} tentatives")


def decide_components(profile: dict[str, Any]) -> list[dict[str, Any]]:
    """
    Envoie le profil CSV à l'agent Gemini et retourne la liste des composants à rendre.
    Inclut un mécanisme de fallback en cas de réponse invalide.
    """
    # Décision UI finale -> Flash (meilleure qualité)
    llm = build_agent("gemini-2.5-flash")

    # Construire un résumé du profil pour le prompt (éviter le JSON trop verbeux)
    profile_summary = {
        "row_count": profile.get("row_count"),
        "column_count": profile.get("column_count"),
        "patterns": profile.get("patterns", []),
        "columns": [
            {
                "name": c["name"],
                "type": c["type"],
                "category": c.get("category"),
                "nulls": c.get("nulls"),
                "unique": c.get("unique"),
                "stats": c.get("stats"),
                "outliers": c.get("outliers"),
            }
            for c in profile.get("columns", [])
        ],
        "chart_data": profile.get("chart_data", {}),
    }

    user_message = f"Dataset profile:\n{json.dumps(profile_summary, indent=2, default=str)}"

    messages = [
        SystemMessage(content=SYSTEM_PROMPT),
        HumanMessage(content=user_message),
    ]

    for attempt in range(3):
        try:
            response = call_llm_with_backoff(llm, messages)
            raw = response.content.strip()
            # Nettoyer les code fences markdown si présentes
            raw = re.sub(r"^```(?:json)?\s*", "", raw)
            raw = re.sub(r"\s*```$", "", raw)
            components = json.loads(raw)
            if isinstance(components, list):
                # Injecter les données chart depuis le profil si absent
                _inject_chart_data(components, profile)
                return components
        except Exception as e:
            # Si l'erreur vient du rate limit, pas la peine de réessayer l'appel 3 fois,
            # on passe directement au fallback.
            if "Rate limit persistant" in str(e):
                print("Passage au fallback immédiat (Rate limit)...")
                return _fallback_components(profile)
                
            # Sinon (par exemple erreur de parsing JSON), on réessaie
            if attempt == 2:
                # Fallback: générer des composants de base depuis le profil
                return _fallback_components(profile)
            continue

    return _fallback_components(profile)


def _inject_chart_data(components: list[dict], profile: dict) -> None:
    """Injecte les données agrégées du profil dans les composants si elles manquent."""
    chart_data = profile.get("chart_data", {})
    for comp in components:
        if comp.get("type") in ["LineChart", "AreaChart"] and not comp.get("data"):
            ts = chart_data.get("timeseries")
            if ts:
                comp["data"] = ts["data"]
                comp.setdefault("props", {})["xKey"] = ts["date_col"]
                comp["props"]["yKey"] = ts["value_col"]
        elif comp.get("type") == "BarChart" and not comp.get("data"):
            bar = chart_data.get("bar")
            if bar:
                comp["data"] = bar["data"]
                comp.setdefault("props", {})["xKey"] = bar["category_col"]
                comp["props"]["yKey"] = bar["value_col"]
        elif comp.get("type") == "PieChart" and not comp.get("data"):
            bar = chart_data.get("bar")
            if bar:
                comp["data"] = bar["data"]
                comp.setdefault("props", {})["nameKey"] = bar["category_col"]
                comp["props"]["valueKey"] = bar["value_col"]
        elif comp.get("type") == "ScatterPlot" and not comp.get("data"):
            scatter = chart_data.get("scatter")
            if scatter:
                comp["data"] = scatter["data"]
                comp.setdefault("props", {})["xKey"] = scatter["x_col"]
                comp["props"]["yKey"] = scatter["y_col"]
        elif comp.get("type") == "RadarChart" and not comp.get("data"):
            bar = chart_data.get("bar")
            if bar:
                comp["data"] = bar["data"]
                comp.setdefault("props", {})["nameKey"] = bar["category_col"]
                comp["props"]["valueKey"] = bar["value_col"]


def _fallback_components(profile: dict) -> list[dict]:
    """Génère des composants de base quand l'agent échoue."""
    components = []
    chart_data = profile.get("chart_data", {})

    # KPI Card
    kpi = chart_data.get("kpi")
    if kpi:
        components.append({
            "type": "KPICard",
            "size": "small",
            "props": {
                "title": kpi["col"].replace("_", " ").title(),
                "value": kpi["value"],
                "unit": "",
                "trend": "neutral",
                "insight": f"Total: {kpi['value']:,.2f} · Average: {kpi['mean']:,.2f}",
            },
        })

    # Bar Chart
    bar = chart_data.get("bar")
    if bar:
        components.append({
            "type": "BarChart",
            "size": "medium",
            "props": {
                "title": f"{bar['value_col']} by {bar['category_col']}".replace("_", " ").title(),
                "xKey": bar["category_col"],
                "yKey": bar["value_col"],
                "insight": "Top categories by value",
            },
            "data": bar["data"],
        })

    # Area Chart (Temporal)
    ts = chart_data.get("timeseries")
    if ts:
        components.append({
            "type": "AreaChart",
            "size": "large",
            "props": {
                "title": f"{ts['value_col']} Trend".replace("_", " ").title(),
                "xKey": ts["date_col"],
                "yKey": ts["value_col"],
                "insight": "Cumulative temporal progression",
            },
            "data": ts["data"],
        })

    # Pie Chart (Proportions) - Pair with AreaChart (8+4=12)
    if bar:
        components.append({
            "type": "PieChart",
            "size": "tall",
            "props": {
                "title": f"{bar['category_col']} Distribution".replace("_", " ").title(),
                "nameKey": bar["category_col"],
                "valueKey": bar["value_col"],
                "insight": "Share by category",
            },
            "data": bar["data"][:5], # Top 5 only for pie
        })

    # Scatter Plot - Pair with BarChart (6+6=12)
    scatter = chart_data.get("scatter")
    if scatter:
        components.append({
            "type": "ScatterPlot",
            "size": "medium",
            "props": {
                "title": f"Correlation: {scatter['x_col']} vs {scatter['y_col']}".replace("_", " ").title(),
                "xKey": scatter["x_col"],
                "yKey": scatter["y_col"],
                "insight": "Inter-variable correlation analysis",
            },
            "data": scatter["data"],
        })

    # Bar Chart (additional categorical view)
    if bar:
        components.append({
            "type": "BarChart",
            "props": {
                "title": f"Ranked {bar['category_col']}".replace("_", " ").title(),
                "xKey": bar["category_col"],
                "yKey": bar["value_col"],
                "insight": "Top performing categories",
            },
            "data": bar["data"],
        })

    return components[:8]


def chat_with_data(message: str, profile: dict[str, Any], history: list[dict]) -> str:
    """Responds to user questions about their data."""
    # Repetitive tasks (chat) -> Flash-Lite (30 RPM, saves Flash credits)
    llm = build_agent("gemini-3.1-flash-lite")

    system = f"""You are a data analyst assistant. The user has uploaded a CSV dataset with the following profile:
{json.dumps(profile, indent=2, default=str)}

Answer questions about the data concisely and helpfully. Be specific with numbers when available.
Respond in the same language as the user's question."""

    messages = [SystemMessage(content=system)]
    for h in history[-6:]:  # Keep the last 6 messages
        if h["role"] == "user":
            messages.append(HumanMessage(content=h["content"]))
        else:
            from langchain_core.messages import AIMessage
            messages.append(AIMessage(content=h["content"]))
    messages.append(HumanMessage(content=message))

    response = call_llm_with_backoff(llm, messages)
    return response.content
