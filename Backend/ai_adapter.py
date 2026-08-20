from models import InvestigationCase
from analysis import analyze_case


def build_investigation_payload(case: InvestigationCase) -> dict:
    analysis = analyze_case(case)

    return {
        "case_id": case.case_id,

        "customer": {
            "name": case.customer.name,
            "customer_id": case.customer.customer_id,
            "account_type": case.customer.account_type,
            "account_number": case.customer.account_number,
            "relationship_since": case.customer.relationship_since,
        },

        "activity_period": {
            "start_date": case.activity_period.start_date,
            "end_date": case.activity_period.end_date,
        },

        "transactions": [
            {
                "date": transaction.date,
                "type": transaction.type,
                "amount": transaction.amount,
                "currency": transaction.currency,
                "counterparty": transaction.counterparty,
                "counterparty_country": transaction.counterparty_country,
            }
            for transaction in case.transactions
        ],

        "officer_notes": case.officer_notes,

        "findings": {
            "officer_findings": case.findings,
            "deterministic_analysis": analysis,
        },

        "reason_for_suspicion": case.reason_for_suspicion,

        "supporting_information": case.supporting_information,
    }  