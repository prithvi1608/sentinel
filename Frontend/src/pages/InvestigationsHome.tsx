import { Link } from "react-router-dom";

function InvestigationsHome() {
  return (
    <div className="investigation-page">

      <div className="investigation-topbar">
        <div>
          <p className="breadcrumb">
            WORKSPACE / INVESTIGATIONS
          </p>

          <h1>Investigations</h1>

          <p className="dashboard-description">
            Review and investigate AML alerts
            requiring compliance attention.
          </p>
        </div>
      </div>

      <div className="sar-empty-state">

        <div className="sar-empty-icon">
          ◈
        </div>

        <div className="sar-empty-content">

          <span className="section-label">
            NO ACTIVE INVESTIGATION
          </span>

          <h2>
            Select a case to begin
          </h2>

          <p>
            No investigation is currently active.
            Open the Alert Dashboard and select
            an AML alert to begin reviewing
            customer activity and risk indicators.
          </p>

          <Link
            to="/"
            className="sar-review-button sar-empty-button"
          >
            View Alert Dashboard
          </Link>

        </div>

      </div>

    </div>
  );
}

export default InvestigationsHome;