import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { formatLabel } from "../utils/format";

import {
  analyzeCaseWithAI,
  getCase,
  getCaseAnalysis,
  getSavedAIResult,
  saveAIResult,
  type AIResult,
  type InvestigationCase,
  type CaseAnalysis,
} from "../api/sentinel";

function Investigation() {
  const { caseId } = useParams();

  const [caseData, setCaseData] =
    useState<InvestigationCase | null>(null);

  const [analysis, setAnalysis] =
    useState<CaseAnalysis | null>(null);

  const [aiResult, setAiResult] =
    useState<AIResult | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [aiLoading, setAiLoading] =
    useState(false);

  const [aiError, setAiError] =
    useState("");

  useEffect(() => {
    async function loadInvestigation() {
      if (!caseId) {
        setError("Case ID is missing.");
        setLoading(false);
        return;
      }

      try {
        const [caseResult, analysisResult] =
          await Promise.all([
            getCase(caseId),
            getCaseAnalysis(caseId),
          ]);

        setCaseData(caseResult);
        setAnalysis(analysisResult);

        const saved =
          getSavedAIResult(caseId);

        if (saved) {
          setAiResult(saved);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load investigation."
        );
      } finally {
        setLoading(false);
      }
    }

    loadInvestigation();
  }, [caseId]);

  async function handleAnalyzeAI() {
    if (!caseId) {
      return;
    }

    setAiLoading(true);
    setAiError("");

    try {
      const result =
        await analyzeCaseWithAI(caseId);

      setAiResult(result);
      saveAIResult(result);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Sentinel AI analysis failed."
      );
    } finally {
      setAiLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="investigation-page">
        <h1>Loading investigation...</h1>
      </div>
    );
  }

  if (
    error ||
    !caseData ||
    !analysis
  ) {
    return (
      <div className="investigation-page">
        <h1>Case Not Found</h1>

        <p>
          The selected investigation case
          could not be loaded.
        </p>

        <Link
          to="/"
          className="sar-review-button"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const formatMoney = (
    amount: number,
    currency = "MYR"
  ) =>
    new Intl.NumberFormat("en-MY", {
      style: "currency",
      currency,
    }).format(amount);

  const transactionDirection = (
    type: string
  ) => {
    const normalized =
      type.toLowerCase();

    if (
      normalized.includes("incoming") ||
      normalized.includes("deposit")
    ) {
      return "Credit";
    }

    return "Debit";
  };

  return (
    <div className="investigation-page">

      {/* HEADER */}

      <div className="investigation-topbar">
        <div>
          <p className="breadcrumb">
            WORKSPACE / INVESTIGATION
          </p>

          <h1>Case Investigation</h1>

          <p className="dashboard-description">
            Review customer activity,
            risk indicators, and Sentinel analysis.
          </p>
        </div>

        <span className="status-badge new">
          {formatLabel(caseData.status)}
        </span>
      </div>

      {/* CASE HEADER */}

      <div className="case-header">
        <div>
          <span className="case-label">
            CASE ID
          </span>

          <h2>{caseData.case_id}</h2>
        </div>

        <span
          className={
            analysis.recommended_priority ===
            "HIGH"
              ? "priority-badge high"
              : "priority-badge medium"
          }
        >
          {analysis.recommended_priority}
        </span>
      </div>

      {/* CUSTOMER PROFILE */}

      <div className="investigation-card">
        <div className="card-heading">
          <div>
            <span className="section-label">
              CUSTOMER PROFILE
            </span>

            <h3>
              {caseData.customer.name}
            </h3>
          </div>

          <span className="customer-type">
            {formatLabel(caseData.customer.account_type)}
          </span>
        </div>

        <div className="customer-details">
          <div>
            <span>Customer ID</span>

            <strong>
              {caseData.customer.customer_id}
            </strong>
          </div>

          <div>
            <span>Account</span>

            <strong>
              {caseData.customer.account_number}
            </strong>
          </div>

          <div>
            <span>Relationship Since</span>

            <strong>
              {caseData.customer
                .relationship_since ??
                "Not provided"}
            </strong>
          </div>

          <div>
            <span>
              Expected Monthly Activity
            </span>

            <strong>
              {formatMoney(
                caseData.customer
                  .expected_monthly_activity
              )}
            </strong>
          </div>
        </div>
      </div>

      {/* CASE CONTEXT */}

      <div className="investigation-card">
        <div className="card-heading">
          <div>
            <span className="section-label">
              CASE CONTEXT
            </span>

            <h3>
              Investigation Review Period
            </h3>
          </div>
        </div>

        <div className="customer-details">
          <div>
            <span>Review Start</span>

            <strong>
              {
                caseData.activity_period
                  .start_date
              }
            </strong>
          </div>

          <div>
            <span>Review End</span>

            <strong>
              {caseData.activity_period
                .end_date ?? "Ongoing"}
            </strong>
          </div>

          <div>
            <span>Officer Notes</span>

            <strong>
              {caseData.officer_notes ||
                "No notes provided"}
            </strong>
          </div>

          <div>
            <span>
              Supporting Information
            </span>

            <strong>
              {caseData
                .supporting_information ||
                "None provided"}
            </strong>
          </div>
        </div>
      </div>

      {/* ALERT INFORMATION */}

      <div className="investigation-card">
        <div className="card-heading">
          <div>
            <span className="section-label">
              ALERT INFORMATION
            </span>

            <h3>
              {formatLabel(caseData.alert_type)}
            </h3>
          </div>

          <span
            className={
              analysis.recommended_priority ===
              "HIGH"
                ? "priority-badge high"
                : "priority-badge medium"
            }
          >
            {analysis.recommended_priority}
          </span>
        </div>

        <div className="alert-reason">
          <span>
            Reason for suspicion
          </span>

          <p>
            {
              caseData.reason_for_suspicion
            }
          </p>
        </div>

        <div className="alert-meta">
          <div>
            <span>Case ID</span>

            <strong>
              {caseData.case_id}
            </strong>
          </div>

          <div>
            <span>Alert Type</span>

            <strong>
              {formatLabel(caseData.alert_type)}
            </strong>
          </div>

          <div>
            <span>Status</span>

            <strong>
              {formatLabel(caseData.status)}
            </strong>
          </div>
        </div>
      </div>

      {/* TRANSACTION HISTORY */}

      <div className="investigation-card">
        <div className="card-heading">
          <div>
            <span className="section-label">
              TRANSACTION HISTORY
            </span>

            <h3>Reviewed Activity</h3>
          </div>

          <span className="customer-type">
            {
              caseData.activity_period
                .start_date
            }
            {" → "}
            {caseData.activity_period
              .end_date ?? "Present"}
          </span>
        </div>

        <div className="transaction-metrics">
          <div>
            <span>Total Volume</span>

            <strong>
              {formatMoney(
                analysis
                  .total_transaction_amount
              )}
            </strong>
          </div>

          <div>
            <span>Transactions</span>

            <strong>
              {analysis.transaction_count}
            </strong>
          </div>

          <div>
            <span>
              Largest Transaction
            </span>

            <strong>
              {formatMoney(
                analysis
                  .largest_transaction
              )}
            </strong>
          </div>

          <div>
            <span>International</span>

            <strong>
              {
                analysis
                  .international_transaction_count
              }
            </strong>
          </div>
        </div>

        <div className="transaction-table-wrapper">
          <table className="transaction-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Counterparty</th>
                <th>Country</th>
                <th>Direction</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {caseData.transactions.map(
                (transaction) => {
                  const direction =
                    transactionDirection(
                      transaction.type
                    );

                  return (
                    <tr
                      key={
                        transaction
                          .transaction_id
                      }
                    >
                      <td>
                        {transaction.date}
                      </td>

                      <td>
                        {formatLabel(transaction.type)}
                      </td>

                      <td>
                        {transaction
                          .counterparty ??
                          "Unknown"}
                      </td>

                      <td>
                        {transaction
                          .counterparty_country ??
                          "Unknown"}
                      </td>

                      <td>
                        <span
                          className={
                            direction ===
                            "Credit"
                              ? "transaction-credit"
                              : "transaction-debit"
                          }
                        >
                          {direction}
                        </span>
                      </td>

                      <td className="transaction-amount">
                        {formatMoney(
                          transaction.amount,
                          transaction.currency
                        )}
                      </td>
                    </tr>
                  );
                }
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DETERMINISTIC ANALYSIS */}

      <div className="investigation-card">
        <div className="card-heading">
          <div>
            <span className="section-label">
              SENTINEL RISK INDICATORS
            </span>

            <h3>Risk Signals</h3>
          </div>
        </div>

        <div className="risk-grid">
          {analysis.risk_indicators.map(
            (indicator, index) => (
              <div
                key={index}
                className={
                  analysis
                    .recommended_priority ===
                  "HIGH"
                    ? "risk-card high-risk"
                    : "risk-card medium-risk"
                }
              >
                <span className="risk-icon">
                  !
                </span>

                <div>
                  <strong>
                    Risk Indicator
                  </strong>

                  <p>{indicator}</p>
                </div>

                <span
                  className={
                    analysis
                      .recommended_priority ===
                    "HIGH"
                      ? "priority-badge high"
                      : "priority-badge medium"
                  }
                >
                  {
                    analysis
                      .recommended_priority
                  }
                </span>
              </div>
            )
          )}
        </div>
      </div>

      {/* SENTINEL AI */}

      <div className="ai-analysis-card">
        <div className="ai-analysis-header">
          <div>
            <span className="section-label">
              SENTINEL AI ANALYSIS
            </span>

            <h3>
              Investigation Analysis
            </h3>
          </div>

          <span className="ai-badge">
            GEMINI
          </span>
        </div>

        {aiLoading && (
          <div className="analysis-section">
            <h4>
              Sentinel is analyzing this case...
            </h4>

            <p>
              The case is being sent through
              Sentinel's AI workflow. This may
              take a few seconds.
            </p>
          </div>
        )}

        {aiError && !aiLoading && (
          <div className="missing-information">
            <h4>
              AI Analysis Failed
            </h4>

            <p>{aiError}</p>
          </div>
        )}

        {!aiLoading &&
          !aiError &&
          !aiResult && (
            <div className="analysis-section">
              <h4>
                Analysis not generated
              </h4>

              <p>
                Run Sentinel AI analysis to
                generate the investigation
                summary and draft SAR.
              </p>
            </div>
          )}

        {aiResult && !aiLoading && (
          <>
            <div className="analysis-section">
              <h4>Activity Summary</h4>

              <p>
                {
                  aiResult.activity_summary
                }
              </p>
            </div>

            <div className="analysis-section">
              <h4>
                Suspicion Rationale
              </h4>

              <p>
                {
                  aiResult
                    .suspicion_rationale
                }
              </p>
            </div>

            <div className="analysis-section">
              <h4>
                Transaction Summary
              </h4>

              <p>
                {
                  aiResult
                    .transaction_summary
                }
              </p>
            </div>

            <div className="missing-information">
              <h4>
                Missing Information
              </h4>

              {aiResult
                .missing_information
                .length === 0 ? (
                <p>
                  No missing information
                  identified.
                </p>
              ) : (
                <ul>
                  {aiResult
                    .missing_information
                    .map((item) => (
                      <li key={item}>
                        {item}
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </>
        )}

        <div className="human-review-warning">
          ⚠ AI output requires human review
        </div>
      </div>

      {/* AI ACTION */}

      <div className="sar-review-action">
        <div>
          <span className="section-label">
            SENTINEL AI
          </span>

          <h3>
            {aiResult
              ? "AI Analysis Complete"
              : "Analyze Investigation"}
          </h3>

          <p>
            {aiResult
              ? "The AI investigation and draft SAR are ready for human review."
              : "Generate an AI-assisted investigation analysis and draft SAR from the current case."}
          </p>

          {aiError && (
            <p>
              You can retry the analysis.
            </p>
          )}
        </div>

        {aiResult ? (
          <Link
            to={`/sar/${caseData.case_id}`}
            className="sar-review-button"
          >
            Review SAR
          </Link>
        ) : (
          <button
            type="button"
            className="sar-review-button"
            onClick={handleAnalyzeAI}
            disabled={aiLoading}
          >
            {aiLoading
              ? "Analyzing..."
              : aiError
                ? "Retry Analysis"
                : "Analyze with Sentinel"}
          </button>
        )}
      </div>
    </div>
  );
}

export default Investigation;