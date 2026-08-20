def analyze_case(case):

    expected_activity = (
        case.customer.expected_monthly_activity.amount
    )

    if not case.transactions:
        return {
            "total_transaction_amount": 0,
            "largest_transaction": 0,
            "transaction_count": 0,
            "international_transaction_count": 0,
            "expected_monthly_activity": expected_activity,
            "risk_indicators": [
                "No transaction data available for analysis."
            ],
            "recommended_priority": "LOW"
        }

    total_transaction_amount = sum(
        transaction.amount
        for transaction in case.transactions
    )

    largest_transaction = max(
        transaction.amount
        for transaction in case.transactions
    )

    international_transactions = [
        transaction
        for transaction in case.transactions
        if transaction.counterparty_country
        and transaction.counterparty_country != "MY"
    ]

    risk_indicators = []

    # Total activity significantly exceeds expected behaviour
    if total_transaction_amount > expected_activity * 3:
        risk_indicators.append(
            "Transaction activity significantly exceeds expected customer behaviour."
        )

    # Single unusually large transaction
    if largest_transaction > expected_activity * 2:
        risk_indicators.append(
            "A single transaction is significantly larger than expected monthly activity."
        )

    # International activity
    if international_transactions:
        risk_indicators.append(
            f"{len(international_transactions)} international transaction(s) detected."
        )

    # Missing counterparty information
    missing_counterparty_count = sum(
        1
        for transaction in case.transactions
        if not transaction.counterparty
    )

    if missing_counterparty_count > 0:
        risk_indicators.append(
            f"{missing_counterparty_count} transaction(s) have missing counterparty information."
        )

    # Priority recommendation
    if len(risk_indicators) >= 3:
        risk_level = "HIGH"
    elif len(risk_indicators) == 2:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    return {
        "total_transaction_amount": total_transaction_amount,
        "largest_transaction": largest_transaction,
        "transaction_count": len(case.transactions),
        "international_transaction_count": len(
            international_transactions
        ),
        "expected_monthly_activity": expected_activity,
        "risk_indicators": risk_indicators,
        "recommended_priority": risk_level
    }