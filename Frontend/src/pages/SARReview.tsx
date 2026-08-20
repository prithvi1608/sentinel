import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  getCase,
  getCaseAnalysis,
  getSavedAIResult,
  submitSAR,
  type AIResult,
  type InvestigationCase,
  type CaseAnalysis,
} from "../api/sentinel";

function SARReview() {
  const { caseId } = useParams();

  const [caseData, setCaseData] =
    useState<InvestigationCase | null>(null);

  const [analysis, setAnalysis] =
    useState<CaseAnalysis | null>(null);

  const [aiResult, setAiResult] =
    useState<AIResult | null>(null);

  const [sarNarrative, setSarNarrative] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [draftSaved, setDraftSaved] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [submitted, setSubmitted] =
    useState(false);

  const [submitError, setSubmitError] =
    useState("");

  const draftStorageKey = caseId
    ? `sentinel-sar-draft-${caseId}`
    : null;

  useEffect(() => {
    async function loadSARCase() {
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

        if (
          caseResult.status === "pending_review"
        ) {
          setSubmitted(true);
        }

        const savedAIResult =
          getSavedAIResult(caseId);

        if (savedAIResult) {
          setAiResult(savedAIResult);

          const savedDraft =
            localStorage.getItem(
              `sentinel-sar-draft-${caseId}`
            );

          if (savedDraft !== null) {
            setSarNarrative(savedDraft);
          } else {
            setSarNarrative(
              savedAIResult.sar_narrative
            );
          }
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load SAR case."
        );
      } finally {
        setLoading(false);
      }
    }

    loadSARCase();
  }, [caseId]);

  function handleSaveDraft() {
    if (!draftStorageKey) {
      return;
    }

    localStorage.setItem(
      draftStorageKey,
      sarNarrative
    );

    setDraftSaved(true);

    window.setTimeout(() => {
      setDraftSaved(false);
    }, 2000);
  }

  async function handleSubmitForReview() {
    if (!caseId) {
      return;
    }

    const narrative =
      sarNarrative.trim();

    if (!narrative) {
      setSubmitError(
        "SAR narrative cannot be empty."
      );
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      const result = await submitSAR(
        caseId,
        narrative
      );

      if (draftStorageKey) {
        localStorage.setItem(
          draftStorageKey,
          narrative
        );
      }

      setSarNarrative(
        result.sar_narrative
      );

      setDraftSaved(true);
      setSubmitted(true);

      setCaseData((current) => {
        if (!current) {
          return current;
        }

        return {
          ...current,
          status: result.status,
        };
      });

    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Unable to submit SAR for review."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="sar-page sar-state-page">
        <div className="sar-state-card">
          <span className="section-label">
            SENTINEL
          </span>

          <h2>
            Loading SAR Review...
          </h2>
        </div>
      </div>
    );
  }

  if (
    error ||
    !caseData ||
    !analysis
  ) {
    return (
      <div className="sar-page sar-state-page">
        <div className="sar-state-card">

          <span className="section-label">
            ERROR
          </span>

          <h2>
            Case Not Found
          </h2>

          <p>
            The selected SAR case
            could not be loaded.
          </p>

          <Link
            to="/"
            className="sar-review-button"
          >
            Back to Dashboard
          </Link>

        </div>
      </div>
    );
  }

  return (
    <div className="sar-page">

      {/* HEADER */}

      <div className="sar-header">
        <div>
          <p className="breadcrumb">
            WORKSPACE / SAR REVIEW
          </p>

          <h1>
            SAR Review
          </h1>

          <p className="dashboard-description">
            Review and edit the
            AI-generated suspicious
            activity report.
          </p>
        </div>

        <span
          className={
            submitted
              ? "status-badge pending"
              : "status-badge review"
          }
        >
          {submitted
            ? "PENDING REVIEW"
            : "DRAFT"}
        </span>
      </div>

      {/* HUMAN REVIEW */}

      {!submitted && (
        <div className="human-review-warning sar-warning">
          ⚠ AI-generated draft — Human review required
        </div>
      )}

      {submitted && (
        <div className="human-review-warning sar-warning">
          ✓ SAR submitted for human review.
        </div>
      )}

      {/* CASE */}

      <div className="investigation-card sar-case-card">
        <div className="card-heading">
          <div>

            <span className="section-label">
              CASE
            </span>

            <h3>
              {caseData.case_id}
              {" — "}
              {caseData.customer.name}
            </h3>

          </div>

          <span
            className={
              analysis
                .recommended_priority === "HIGH"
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
      </div>

      {/* NO AI RESULT */}

      {!aiResult && (
        <div className="sar-empty-state">

          <div className="sar-empty-icon">
            AI
          </div>

          <div className="sar-empty-content">

            <span className="section-label">
              SENTINEL AI
            </span>

            <h2>
              SAR analysis not generated
            </h2>

            <p>
              This case does not currently
              have an AI-generated SAR draft.
              Return to the investigation page
              and run Sentinel AI analysis first.
            </p>

            <Link
              to={`/investigation/${caseData.case_id}`}
              className="sar-review-button sar-empty-button"
            >
              Return to Investigation
            </Link>

          </div>
        </div>
      )}

      {/* AI RESULT */}

      {aiResult && (
        <>

          <div className="investigation-card">

            <span className="section-label">
              ACTIVITY SUMMARY
            </span>

            <h3>
              Suspicious Account Activity
            </h3>

            <p>
              {aiResult.activity_summary}
            </p>

          </div>

          <div className="investigation-card">

            <span className="section-label">
              SUSPICION RATIONALE
            </span>

            <h3>
              Reason for Suspicion
            </h3>

            <p>
              {
                aiResult
                  .suspicion_rationale
              }
            </p>

          </div>

          <div className="investigation-card">

            <span className="section-label">
              TRANSACTION SUMMARY
            </span>

            <h3>
              Reviewed Activity
            </h3>

            <p>
              {
                aiResult
                  .transaction_summary
              }
            </p>

          </div>

          <div className="investigation-card">

            <span className="section-label">
              SAR NARRATIVE
            </span>

            <h3>
              AI-Generated Draft
            </h3>

            <textarea
              className="sar-editor"
              value={sarNarrative}
              disabled={submitted}
              onChange={(event) => {
                setSarNarrative(
                  event.target.value
                );

                setDraftSaved(false);
                setSubmitError("");
              }}
            />

            <p className="editor-hint">
              {submitted
                ? "This SAR has been submitted for review."
                : "This narrative is editable. Review and modify the content before submitting."}
            </p>

          </div>

          <div className="investigation-card">

            <span className="section-label">
              MISSING INFORMATION
            </span>

            <h3>
              Information Required
            </h3>

            {aiResult
              .missing_information
              .length === 0 ? (

              <p>
                No missing information
                identified.
              </p>

            ) : (

              aiResult
                .missing_information
                .map((item) => (

                  <div
                    key={item}
                    className="sar-missing-item"
                  >
                    ⚠ {item}
                  </div>

                ))

            )}

          </div>

          {aiResult.requires_human_review &&
            !submitted && (

              <div className="human-review-warning sar-warning">
                ⚠ Sentinel AI has marked
                this case as requiring
                human review.
              </div>

            )}

          {submitError && (

            <div className="human-review-warning sar-warning">
              ⚠ {submitError}
            </div>

          )}

          {/* ACTIONS */}

          <div className="sar-actions">

            <Link
              to={`/investigation/${caseData.case_id}`}
              className="secondary-button"
            >
              Back to Investigation
            </Link>

            <button
              type="button"
              className="secondary-button"
              onClick={handleSaveDraft}
              disabled={submitted}
            >
              {draftSaved
                ? "Draft Saved ✓"
                : "Save Draft"}
            </button>

            <button
              type="button"
              className="analyze-button"
              onClick={handleSubmitForReview}
              disabled={
                submitting ||
                submitted
              }
            >
              {submitting
                ? "Submitting..."
                : submitted
                  ? "Submitted ✓"
                  : "Submit for Review"}
            </button>

          </div>

        </>
      )}

    </div>
  );
}

export default SARReview;