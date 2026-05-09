# 🛰️ DataSense — Kill the Dashboard
> **"Agentic Interfaces — build UIs that agents render at runtime."**

DataSense is a generative, agent-driven data visualization platform built for the **Generative UI Global Hackathon**. It is designed to replace static dashboard templates with a dynamic, LLM-orchestrated experience where the interface is a direct consequence of the data analysis.

![alt text](image.png)

## 🎯 The Vision: "Kill the Dashboard"
Traditional dashboards are rigid, pre-built, and often overwhelming. DataSense follows the **"Kill the Dashboard"** hackathon track:
- **No Pre-built Pages**: The entire UI is generated at runtime based on the uploaded data.
- **Agent as Architect**: The agent decides the layout (Bento Box), the chart types, and the analytical focus.
- **Beyond the Chat Bubble**: It provides a spatial, interactive workspace that a text-only chatbot simply cannot replicate.

## 🛠️ The Tech Stack
Built on the core protocols of the Generative UI frontier:
- **🧠 Brain**: LangChain + Google Gemini 2.5 Flash.
- **📐 UI Protocol**: **A2UI (Agent-to-User Interface)** — Declarative, client-agnostic component blueprints.
- **🔄 Sync Layer**: **AG-UI / CopilotKit** — Real-time state synchronization between Agent and UI.
- **🔌 Connectivity**: **MCP (Model Context Protocol)** — Backend exposed as a functional MCP Server for cross-agent tool usage.
- **🎨 Design**: Terminal-inspired "Hyperstudio" aesthetic with an Elastic Bento Box layout.

## 🚀 How It Works
1. **Ingest**: Data is analyzed via a **MCP-compliant** profiling engine.
2. **Reason**: A Gemini agent analyzes the data patterns (Temporal, Categorical, Correlational).
3. **Orchestrate**: The agent generates an **A2UI Adjacency List** specifying the exact tiles needed.
4. **Render**: The React frontend synchronizes via **AG-UI**, rendering a responsive, drag-and-drop dashboard.

## 🚦 Quick Start

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # venv\Scripts\activate on Windows
pip install -r requirements.txt

# Configure your environment
cp .env.example .env
# Edit .env and add GOOGLE_API_KEY=your_key_here

# Launch the MCP Server
uvicorn main:app --reload
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` to enter the Copilot Engine.

## 📜 Protocol Compliance & Testing

### MCP (Model Context Protocol)
DataSense is a functional MCP Server. You can interact with it via any MCP client or `curl`:

**List Discovery:**
```bash
curl http://localhost:8000/mcp/list_tools
```

**Remote Analysis Trigger:**
```bash
curl -X POST http://localhost:8000/mcp/call_tool \
     -H "Content-Type: application/json" \
     -d '{"tool_name": "analyze_csv", "arguments": {"path": "/path/to/your/data.csv"}}'
```
*Note: Triggering analysis via MCP will automatically update the browser UI in real-time.*

### A2UI & AG-UI
- **A2UI**: Components are streamed as a flat list with unique IDs, enabling native rendering on any client.
- **AG-UI**: Uses the `useCopilot` context to track lifecycle states (`analyzing`, `deciding`, `rendering`) and sync insights.

## ⚠️ API Credit Notice
During development, we encountered significant stability issues with Gemini API credits. We implemented aggressive backoff strategies and fallback logic (Flash-Lite) to ensure the agentic pipeline remains stable for the hackathon presentation.

---
*Built with ❤️ for the Generative UI Global Hackathon.*
