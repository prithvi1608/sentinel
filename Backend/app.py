from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from database import cases, reset_cases
from analysis import analyze_case
from ai_adapter import build_investigation_payload
from ai_client import send_to_ai
from models import SARSubmission


app = FastAPI(
    title="Sentinel API",
    version="1.0"
)


# --------------------------------------------------
# CORS
# Allows Vidhi's React frontend to access Sentinel.
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "https://sentinel-frontend-yuj1.onrender.com",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "name": "Sentinel",
        "version": "1.0",
        "status": "running",
        "message": "AML Investigation Copilot"
    }


# --------------------------------------------------
# CASE QUEUE
# Used by Vidhi's dashboard.
# --------------------------------------------------

@app.get("/api/cases")
def get_cases():

    result = []

    for case in cases.values():

        analysis = analyze_case(case)

        result.append({
            "case_id": case.case_id,
            "customer_name": case.customer.name,
            "alert_type": case.alert_type,
            "priority": analysis["recommended_priority"],
            "status": case.status
        })

    return result


# --------------------------------------------------
# INDIVIDUAL CASE
# --------------------------------------------------

@app.get("/api/cases/{case_id}")
def get_case(case_id: str):

    case = cases.get(case_id)

    if case is None:
        raise HTTPException(
            status_code=404,
            detail=f"Case {case_id} not found"
        )

    return case


# --------------------------------------------------
# DETERMINISTIC ANALYSIS
# --------------------------------------------------

@app.get("/api/cases/{case_id}/analysis")
def get_case_analysis(case_id: str):

    case = cases.get(case_id)

    if case is None:
        raise HTTPException(
            status_code=404,
            detail=f"Case {case_id} not found"
        )

    return analyze_case(case)

# --------------------------------------------------
# AI PAYLOAD PREVIEW
# Shows exactly what will be sent to Sabrina's AI.
# --------------------------------------------------

@app.get("/api/cases/{case_id}/ai-payload")
def get_ai_payload(case_id: str):

    case = cases.get(case_id)

    if case is None:
        raise HTTPException(
            status_code=404,
            detail=f"Case {case_id} not found"
        )

    return build_investigation_payload(case)

@app.post("/api/cases/{case_id}/analyze-ai")
async def analyze_case_with_ai(case_id: str):

    case = cases.get(case_id)

    if case is None:
        raise HTTPException(
            status_code=404,
            detail=f"Case {case_id} not found"
        )

    payload = build_investigation_payload(case)

    try:
        ai_result = await send_to_ai(payload)

    except RuntimeError as error:
        raise HTTPException(
            status_code=502,
            detail=str(error)
        )

    return ai_result

@app.post("/api/cases/{case_id}/submit-sar")
async def submit_sar(
    case_id: str,
    submission: SARSubmission
):
    case = cases.get(case_id)

    if case is None:
        raise HTTPException(
            status_code=404,
            detail=f"Case {case_id} not found"
        )

    narrative = submission.sar_narrative.strip()

    if not narrative:
        raise HTTPException(
            status_code=400,
            detail="SAR narrative cannot be empty"
        )

    case.status = "pending_review"

    return {
        "case_id": case_id,
        "status": case.status,
        "message": "SAR submitted for human review.",
        "sar_narrative": narrative
    }

@app.post("/api/reset")
def reset_demo():
    reset_cases()

    return {
        "status": "reset",
        "message": "Sentinel demo state has been reset.",
        "case_count": len(cases),
    }