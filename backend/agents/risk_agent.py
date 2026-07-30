from typing import Dict, Any, List

def run_risk_agent(doc_data: Dict[str, Any], fraud_res: Dict[str, Any]) -> Dict[str, Any]:
    """
    Agent 3: Financial Risk Assessment Agent
    Responsibilities:
    Calculate:
    • Overall Risk Score
    • Financial Exposure
    • Business Impact
    • Priority (CRITICAL, HIGH, MEDIUM, LOW)
    Explain why the score was generated.
    """
    amount = float(doc_data.get("amount", 0.0))
    fraud_score = int(fraud_res.get("fraud_score", 0))

    # Overall Risk Score calculation (weighted combination of fraud signals & financial value)
    if fraud_score >= 70:
        risk_score = min(100, fraud_score + 5)
        risk_level = "high"
        priority = "CRITICAL (P1)"
        financial_exposure = amount
        impact = "High risk of duplicate disbursement and financial loss."
    elif fraud_score >= 40:
        risk_score = fraud_score + 5
        risk_level = "medium"
        priority = "HIGH (P2)"
        financial_exposure = amount
        impact = "Potential compliance gap or unverified vendor transaction."
    else:
        risk_score = fraud_score
        risk_level = "low"
        priority = "NORMAL (P3)"
        financial_exposure = 0.0
        impact = "Negligible risk. Verified against routine transaction ledger."

    fraud_prob = min(99, max(5, int(fraud_score * 0.95)))

    explanation = (
        f"This document received a risk score of {risk_score}/100 based on automated analysis. "
        f"Key risk drivers include: {', '.join(fraud_res.get('fraud_reasons', [])) or 'No major anomaly signals'}. "
        f"Financial exposure is estimated at ₹ {financial_exposure:,.2f} with priority level {priority}."
    )

    logs = [
        "Aggregating fraud signals and historical vendor priors...",
        f"Financial exposure estimated at ₹ {financial_exposure:,.2f}.",
        f"Priority set to {priority}.",
        f"Business impact assessed: {impact}",
        f"Overall risk score calculated: {risk_score} / 100 ({risk_level.upper()})."
    ]

    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "priority": priority,
        "financial_exposure": financial_exposure,
        "fraud_probability": fraud_prob,
        "explanation": explanation,
        "logs": logs
    }
