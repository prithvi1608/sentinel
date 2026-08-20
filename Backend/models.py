from pydantic import BaseModel
from typing import Optional


class ExpectedMonthlyActivity(BaseModel):
    amount: float
    currency: str
    description: Optional[str] = None


class Customer(BaseModel):
    name: str
    customer_id: str
    account_type: str
    account_number: str
    relationship_since: Optional[str] = None
    expected_monthly_activity: ExpectedMonthlyActivity


class Transaction(BaseModel):
    transaction_id: str
    date: str
    type: str
    amount: float
    currency: str
    counterparty: Optional[str] = None
    counterparty_country: Optional[str] = None


class ActivityPeriod(BaseModel):
    start_date: str
    end_date: Optional[str] = None


class InvestigationCase(BaseModel):
    case_id: str
    customer: Customer
    activity_period: ActivityPeriod
    transactions: list[Transaction]

    alert_type: str
    status: str

    officer_notes: str = ""
    findings: str = ""
    reason_for_suspicion: str = ""
    supporting_information: Optional[str] = None


class AIResponse(BaseModel):
    case_id: str
    activity_summary: str
    suspicion_rationale: str
    transaction_summary: str
    sar_narrative: str
    missing_information: list[str]
    requires_human_review: bool = True


class OfficerDecision(BaseModel):
    decision: str
    officer_notes: str = ""

class SARSubmission(BaseModel):
    sar_narrative: str