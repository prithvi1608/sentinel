import { Link } from "react-router-dom";

function SARHome() {
  const activeCaseId =
    localStorage.getItem(
      "sentinel-active-case"
    );

  return (
    <div className="sar-page">

      <div className="sar-header">
        <div>
          <p className="breadcrumb">
            WORKSPACE / SAR REVIEW
          </p>

          <h1>SAR Review</h1>

          <p className="dashboard-description">
            Review AI-generated suspicious
            activity report drafts.
          </p>
        </div>
      </div>

      <div className="sar-empty-state">

        <div className="sar-empty-icon">
          AI
        </div>

        <div className="sar-empty-content">

          <span className="section-label">
            NO SAR AVAILABLE
          </span>

          <h2>
            No SAR draft has been generated
          </h2>

          <p>
            Sentinel must analyze an investigation
            before a SAR draft becomes available.
            Open an investigation and run the
            Sentinel AI analysis first.
          </p>

          {activeCaseId ? (
            <Link
              to={`/investigation/${activeCaseId}`}
              className="sar-review-button sar-empty-button"
            >
              Return to Active Investigation
            </Link>
          ) : (
            <Link
              to="/"
              className="sar-review-button sar-empty-button"
            >
              View Alert Dashboard
            </Link>
          )}

        </div>

      </div>

    </div>
  );
}

export default SARHome;