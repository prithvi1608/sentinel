import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

type SentinelSettings = {
  name: string;
  email: string;
  alertNotifications: boolean;
  caseUpdates: boolean;
  emailNotifications: boolean;
  compactDashboard: boolean;
};

const DEFAULT_NAME = "Compliance Officer";

function Sidebar() {
  const location = useLocation();

  const [officerName, setOfficerName] =
    useState(DEFAULT_NAME);

  useEffect(() => {
    function loadOfficerName() {
      const stored =
        localStorage.getItem(
          "sentinel-settings"
        );

      if (!stored) {
        setOfficerName(DEFAULT_NAME);
        return;
      }

      try {
        const parsed =
          JSON.parse(
            stored
          ) as Partial<SentinelSettings>;

        setOfficerName(
          parsed.name?.trim() ||
            DEFAULT_NAME
        );
      } catch {
        setOfficerName(DEFAULT_NAME);
      }
    }

    loadOfficerName();

    window.addEventListener(
      "sentinel-settings-updated",
      loadOfficerName
    );

    window.addEventListener(
      "storage",
      loadOfficerName
    );

    return () => {
      window.removeEventListener(
        "sentinel-settings-updated",
        loadOfficerName
      );

      window.removeEventListener(
        "storage",
        loadOfficerName
      );
    };
  }, []);

  const investigationMatch =
    location.pathname.match(
      /^\/investigation\/([^/]+)/
    );

  const sarMatch =
    location.pathname.match(
      /^\/sar\/([^/]+)/
    );

  const currentCaseId =
    investigationMatch?.[1] ??
    sarMatch?.[1] ??
    null;

  if (currentCaseId) {
    localStorage.setItem(
      "sentinel-active-case",
      currentCaseId
    );
  }

  const activeCaseId =
    currentCaseId ??
    localStorage.getItem(
      "sentinel-active-case"
    );

  const investigationPath =
    activeCaseId
      ? `/investigation/${activeCaseId}`
      : "/investigations";

  const hasSAR =
    activeCaseId &&
    sessionStorage.getItem(
      `sentinel-ai-${activeCaseId}`
    );

  const sarPath =
    activeCaseId && hasSAR
      ? `/sar/${activeCaseId}`
      : "/sar";

  const avatarLetter =
    officerName
      .trim()
      .charAt(0)
      .toUpperCase() || "C";

  return (
    <aside className="sidebar">

      <div className="sidebar-logo">

        <div className="logo-mark">
          S
        </div>

        <div>
          <div className="logo-name">
            SENTINEL
          </div>

          <div className="logo-subtitle">
            AML INVESTIGATION
          </div>
        </div>

      </div>

      <nav className="sidebar-nav">

        <div className="nav-section-title">
          WORKSPACE
        </div>

        <Link
          to="/"
          className={`nav-item ${
            location.pathname === "/"
              ? "active"
              : ""
          }`}
        >
          <span>▦</span>
          Alert Dashboard
        </Link>

        <Link
          to={investigationPath}
          className={`nav-item ${
            location.pathname.startsWith(
              "/investigation"
            )
              ? "active"
              : ""
          }`}
        >
          <span>◈</span>
          Investigations
        </Link>

        <Link
          to={sarPath}
          className={`nav-item ${
            location.pathname.startsWith(
              "/sar"
            )
              ? "active"
              : ""
          }`}
        >
          <span>▤</span>
          SAR Review
        </Link>

        <div className="nav-section-title">
          SYSTEM
        </div>

        <Link
          to="/settings"
          className={`nav-item ${
            location.pathname.startsWith(
              "/settings"
            )
              ? "active"
              : ""
          }`}
        >
          <span>⚙</span>
          Settings
        </Link>

      </nav>

      <div className="sidebar-footer">

        <div className="officer-avatar">
          {avatarLetter}
        </div>

        <div>

          <div className="officer-name">
            {officerName}
          </div>

          <div className="officer-role">
            Investigation Desk
          </div>

        </div>

      </div>

    </aside>
  );
}

export default Sidebar;