# Sentinel

**AI-Assisted AML Investigation and SAR Drafting Platform**

Sentinel is a prototype AML investigation platform that combines deterministic backend analysis with AI-assisted SAR drafting while keeping the compliance officer in control of the final review process.

---

# 1. How to Run / Test the Prototype

## Live Deployment

Sentinel is available as a publicly accessible deployment:

**Application:** https://sentinel-frontend-yuj1.onrender.com

The frontend communicates with a separately deployed FastAPI backend hosted on Render.

> Note: The services use Render's free hosting tier. If a service has been inactive, the first request may take additional time while the service starts.

## Prerequisites

Install:

- Python 3
- Node.js
- npm

The AI-assisted SAR feature also requires access to the configured n8n workflow and Google Gemini credentials.

---

## Backend Setup

Open a terminal in the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

### Windows PowerShell

Activate it with:

```powershell
.\.venv\Scripts\Activate.ps1
```

If PowerShell blocks activation, use the virtual environment Python directly.

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
python -m uvicorn app:app --reload
```

The FastAPI backend should run at:

```text
http://127.0.0.1:8000
```

Keep this terminal running.

---

## Frontend Setup

Open a second terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Vite will display the local frontend URL in the terminal.

Open that URL in a browser.

---

## Recommended Test Flow

Use the following workflow to test the prototype end to end.

### Step 1 — Open the Alert Dashboard

The dashboard displays available AML cases, priorities, alert types, and workflow status.

### Step 2 — Investigate a Case

Click:

```text
Investigate
```

Sentinel displays:

- customer profile
- account information
- activity period
- alert information
- transaction history
- deterministic transaction metrics
- risk indicators
- recommended priority

### Step 3 — Run Sentinel AI

Click:

```text
Analyze with Sentinel
```

The frontend calls the FastAPI backend.

The backend prepares the investigation payload and sends it to the n8n AI workflow.

The AI response is returned to Sentinel and displayed in the Investigation page.

### Step 4 — Review AI Output

The AI section displays:

- activity summary
- suspicion rationale
- transaction summary
- missing information

The AI also generates a draft SAR narrative.

### Step 5 — Open SAR Review

Click:

```text
Review SAR
```

The generated SAR narrative is displayed in an editable review page.

### Step 6 — Edit and Save Draft

The compliance officer can modify the SAR narrative.

Click:

```text
Save Draft
```

to preserve the edited prototype draft.

### Step 7 — Submit for Review

Click:

```text
Submit for Review
```

The case status changes to:

```text
Pending SAR Review
```

The dashboard reflects the updated workflow state.

---

## Resetting the Demo

For repeated demonstrations, Sentinel includes a reset function.

Navigate to:

```text
Settings
```

and select:

```text
Reset Demo
```

This restores the original prototype state, including:

- original case statuses
- active investigation state
- generated AI results
- saved SAR drafts
- officer preferences
- display preferences

---

# 2. Dependencies

## Backend

Backend dependencies are defined in:

```text
backend/requirements.txt
```

Core backend technologies include:

- FastAPI
- Uvicorn
- Pydantic
- HTTPX

Install with:

```bash
pip install -r requirements.txt
```

---

## Frontend

Frontend dependencies are defined in:

```text
frontend/package.json
```

Core frontend technologies include:

- React
- React DOM
- React Router
- TypeScript
- Vite

Install with:

```bash
npm install
```

---

## AI Workflow

Sentinel uses:

- n8n
- Google Gemini
- structured output parsing
- JSON webhook integration

The exported n8n workflow is included at:

```text
ai-workflow/sentinel-sar-ai-workflow.json
```

API keys and credentials are not stored in the repository.

---

# 3. Key Architectural Notes

## High-Level Architecture

```text
React Frontend
      |
      v
FastAPI Backend
      |
      +------ Deterministic AML Analysis
      |
      v
n8n Webhook
      |
      v
Google Gemini
      |
      v
Structured AI Response
      |
      v
FastAPI
      |
      v
Investigation / SAR Review UI
```

---

## Frontend Layer

The React frontend acts as the user-facing investigation workspace.

It handles:

- alert dashboard
- case navigation
- investigation display
- risk indicator display
- AI result display
- SAR review
- SAR editing
- draft saving
- submission workflow
- settings
- dark mode
- compact dashboard mode
- demo reset controls

The frontend receives case data dynamically from the backend.

---

## Backend Layer

The FastAPI backend is the main integration layer.

It handles:

- loading AML case data
- exposing case APIs
- deterministic transaction analysis
- risk indicator generation
- priority recommendation
- AI payload construction
- communication with the n8n webhook
- AI response validation
- workflow status updates
- demo-state reset

---

## Deterministic Analysis

Sentinel deliberately separates deterministic calculations from generative AI.

The backend calculates:

- total transaction amount
- largest transaction
- transaction count
- international transaction count
- expected monthly activity
- risk indicators
- recommended priority

These values come from backend logic rather than the language model.

---

## AI Integration

The backend sends a structured investigation payload to the n8n workflow.

The AI workflow receives:

- case information
- customer information
- activity period
- transactions
- officer notes
- findings
- reason for suspicion
- supporting information
- deterministic analysis

Gemini then produces a structured response containing:

```text
case_id
activity_summary
suspicion_rationale
transaction_summary
sar_narrative
missing_information
requires_human_review
```

The workflow is designed so:

```text
requires_human_review = true
```

The AI does not autonomously submit or file SARs.

---

## Human-in-the-Loop Design

Sentinel follows this workflow:

```text
AML Alert
   |
   v
Human Investigation
   |
   v
Deterministic Analysis
   |
   v
AI-Assisted Investigation Summary
   |
   v
AI-Generated SAR Draft
   |
   v
Human Editing
   |
   v
Submit for Human Review
```

The AI assists with drafting and summarization.

The compliance officer remains responsible for reviewing and editing the output.

---

## Data Layer

Prototype case data is stored as structured JSON case files in:

```text
backend/data/cases/
```

Cases are loaded and validated by the backend when Sentinel starts.

The current prototype includes multiple AML test cases representing different transaction and risk scenarios.

---

## AI Workflow Export

The n8n workflow is included in:

```text
ai-workflow/sentinel-sar-ai-workflow.json
```

The workflow contains:

- POST webhook trigger
- Gemini language model
- SAR drafting instructions
- structured output schema
- JavaScript response normalization
- webhook response

The AI instructions explicitly require the model to use only information contained in the provided investigation payload and to identify missing information rather than invent facts.

---

# 4. Prototype Notes and Limitations

Sentinel is a hackathon prototype and is not intended for production financial-crime operations.

Current prototype limitations include:

- no production authentication
- no production authorization
- no production database
- no production audit trail
- no real email notification delivery
- no autonomous SAR filing
- no autonomous compliance decision-making
- browser storage is used for some prototype UI state
- workflow case changes are held in prototype backend state during runtime

The SAR narrative produced by the AI is always treated as a draft.

Human review remains mandatory.

---

## Repository Structure

```text
sentinel/
|
|-- backend/
|   |-- app.py
|   |-- models.py
|   |-- database.py
|   |-- analysis.py
|   |-- ai_adapter.py
|   |-- ai_client.py
|   |-- requirements.txt
|   `-- data/
|
|-- frontend/
|   |-- src/
|   |-- public/
|   |-- package.json
|   |-- package-lock.json
|   `-- vite.config.ts
|
|-- ai-workflow/
|   `-- sentinel-sar-ai-workflow.json
|
|-- .gitignore
`-- README.md
```

---

## Security Note

Secrets, API keys, Gemini credentials, and n8n credentials are intentionally excluded from the repository.

The submitted workflow export references externally configured n8n credentials but does not include the underlying secret values.

---

# Sentinel

**AI-assisted investigation. Human-controlled compliance.**