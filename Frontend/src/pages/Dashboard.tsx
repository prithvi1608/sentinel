import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getAlerts,
  type SentinelAlert,
} from "../api/sentinel";

import { formatLabel } from "../utils/format";

function Dashboard() {
  const [alerts, setAlerts] = useState<SentinelAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAlerts() {
      try {
        const data = await getAlerts();
        setAlerts(data);
      } catch {
        setError(
          "Unable to load alerts from Sentinel backend."
        );
      } finally {
        setLoading(false);
      }
    }

    loadAlerts();
  }, []);

  const highPriorityCount = alerts.filter(
    (alert) =>
      alert.priority.toUpperCase() === "HIGH"
  ).length;

  const underInvestigationCount = alerts.filter(
    (alert) =>
      alert.status.toLowerCase() === "under_review"
  ).length;

  const pendingReviewCount = alerts.filter(
    (alert) =>
      alert.status.toLowerCase() === "pending_review"
  ).length;

  function getStatusClass(status: string) {
    const normalized = status.toLowerCase();

    if (normalized === "new") {
      return "status-badge new";
    }

    if (normalized === "pending_review") {
      return "status-badge pending";
    }

    if (normalized === "closed") {
      return "status-badge closed";
    }

    return "status-badge review";
  }

  function getPriorityClass(priority: string) {
    const normalized = priority.toUpperCase();

    if (normalized === "HIGH") {
      return "priority-badge high";
    }

    return "priority-badge medium";
  }

  return (
    <div className="dashboard">

      {/* HEADER */}

      <div className="dashboard-header">
        <div>
          <p className="breadcrumb">
            WORKSPACE / ALERTS
          </p>

          <h1>Alert Dashboard</h1>

          <p className="dashboard-description">
            Review and investigate alerts
            requiring compliance attention.
          </p>
        </div>

        <div className="header-status">
          <span className="status-dot"></span>
          Monitoring Active
        </div>
      </div>

      {/* SUMMARY */}

      <div className="summary-grid">

        <div className="summary-card">
          <span>Total Alerts</span>
          <strong>{alerts.length}</strong>
        </div>

        <div className="summary-card">
          <span>High Priority</span>
          <strong>{highPriorityCount}</strong>
        </div>

        <div className="summary-card">
          <span>Under Investigation</span>
          <strong>{underInvestigationCount}</strong>
        </div>

        <div className="summary-card">
          <span>Pending SAR Review</span>
          <strong>{pendingReviewCount}</strong>
        </div>

      </div>

      {/* ALERT TABLE */}

      <div className="alert-table-container">

        {loading && (
          <p>
            Loading Sentinel alerts...
          </p>
        )}

        {error && (
          <p>
            {error}
          </p>
        )}

        {!loading &&
          !error &&
          alerts.length === 0 && (
            <p>
              No AML alerts are currently available.
            </p>
          )}

        {!loading &&
          !error &&
          alerts.length > 0 && (

            <table className="alert-table">

              <thead>
                <tr>
                  <th>Alert ID</th>
                  <th>Customer</th>
                  <th>Alert Type</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {alerts.map((alert) => (

                  <tr key={alert.id}>

                    <td>
                      {alert.id}
                    </td>

                    <td>
                      {alert.customer}
                    </td>

                    <td>
                      {formatLabel(
                        alert.alertType
                      )}
                    </td>

                    <td>
                      <span
                        className={
                          getPriorityClass(
                            alert.priority
                          )
                        }
                      >
                        {formatLabel(
                          alert.priority
                        )}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          getStatusClass(
                            alert.status
                          )
                        }
                      >
                        {formatLabel(
                          alert.status
                        )}
                      </span>
                    </td>

                    <td>
                      <Link
                        to={`/investigation/${alert.id}`}
                        className="investigate-button"
                      >
                        Investigate
                      </Link>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          )}

      </div>

    </div>
  );
}

export default Dashboard;