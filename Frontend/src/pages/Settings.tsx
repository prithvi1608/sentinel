import { useEffect, useState } from "react";
import { resetSentinelDemo } from "../api/sentinel";

type SentinelSettings = {
  name: string;
  email: string;
  alertNotifications: boolean;
  caseUpdates: boolean;
  emailNotifications: boolean;
  compactDashboard: boolean;
  darkMode: boolean;
};

const DEFAULT_SETTINGS: SentinelSettings = {
  name: "Compliance Officer",
  email: "officer@sentinel.local",
  alertNotifications: true,
  caseUpdates: true,
  emailNotifications: false,
  compactDashboard: false,
  darkMode: false,
};

const STORAGE_KEY =
  "sentinel-settings";


function Settings() {
  const [settings, setSettings] =
    useState<SentinelSettings>(
      DEFAULT_SETTINGS
    );

  const [savedSettings, setSavedSettings] =
    useState<SentinelSettings>(
      DEFAULT_SETTINGS
    );

  const [saved, setSaved] =
    useState(false);

  const [resetting, setResetting] =
    useState(false);

  const [resetMessage, setResetMessage] =
    useState("");

  const [resetError, setResetError] =
    useState("");


  useEffect(() => {
    const stored =
      localStorage.getItem(
        STORAGE_KEY
      );

    if (!stored) {
      setSettings(
        DEFAULT_SETTINGS
      );

      setSavedSettings(
        DEFAULT_SETTINGS
      );

      applyPreferences(
        DEFAULT_SETTINGS
      );

      return;
    }

    try {
      const parsed =
        JSON.parse(stored);

      const merged:
        SentinelSettings = {
          ...DEFAULT_SETTINGS,
          ...parsed,
        };

      setSettings(merged);
      setSavedSettings(merged);

      applyPreferences(merged);

    } catch {
      setSettings(
        DEFAULT_SETTINGS
      );

      setSavedSettings(
        DEFAULT_SETTINGS
      );

      applyPreferences(
        DEFAULT_SETTINGS
      );
    }
  }, []);


  function applyPreferences(
    preferences: SentinelSettings
  ) {
    document.body.classList.toggle(
      "compact-dashboard",
      preferences.compactDashboard
    );

    document.body.classList.toggle(
      "dark-mode",
      preferences.darkMode
    );
  }


  function updateSetting<
    K extends keyof SentinelSettings
  >(
    key: K,
    value: SentinelSettings[K]
  ) {
    setSettings(
      (current) => ({
        ...current,
        [key]: value,
      })
    );

    setSaved(false);
  }


  function handleSaveChanges() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(settings)
    );

    window.dispatchEvent(
      new Event(
        "sentinel-settings-updated"
      )
    );

    setSavedSettings(settings);

    applyPreferences(settings);

    setSaved(true);

    window.setTimeout(() => {
      setSaved(false);
    }, 2500);
  }


  function handleCancel() {
    setSettings(
      savedSettings
    );

    applyPreferences(
      savedSettings
    );

    setSaved(false);
  }


  async function handleResetDemo() {
    const confirmed =
      window.confirm(
        "Reset Sentinel to the original demo state?\n\nThis will clear generated AI results, saved SAR drafts, the active investigation, officer settings, and restore backend case statuses."
      );

    if (!confirmed) {
      return;
    }

    setResetting(true);
    setResetMessage("");
    setResetError("");

    try {
      await resetSentinelDemo();

      /*
       * Reset officer/settings state.
       */
      localStorage.removeItem(
        STORAGE_KEY
      );

      setSettings(
        DEFAULT_SETTINGS
      );

      setSavedSettings(
        DEFAULT_SETTINGS
      );

      applyPreferences(
        DEFAULT_SETTINGS
      );

      window.dispatchEvent(
        new Event(
          "sentinel-settings-updated"
        )
      );

      /*
       * Clear active investigation.
       */
      localStorage.removeItem(
        "sentinel-active-case"
      );

      /*
       * Clear saved SAR drafts.
       */
      Object.keys(
        localStorage
      )
        .filter((key) =>
          key.startsWith(
            "sentinel-sar-draft-"
          )
        )
        .forEach((key) => {
          localStorage.removeItem(
            key
          );
        });

      /*
       * Clear Gemini / AI results.
       */
      sessionStorage.clear();

      setResetMessage(
        "Sentinel demo reset successfully."
      );

      window.setTimeout(() => {
        setResetMessage("");
      }, 3000);

    } catch (err) {
      setResetError(
        err instanceof Error
          ? err.message
          : "Unable to reset Sentinel demo."
      );

    } finally {
      setResetting(false);
    }
  }


  const hasChanges =
    JSON.stringify(settings) !==
    JSON.stringify(
      savedSettings
    );


  return (
    <div className="settings-page">

      {/* HEADER */}

      <div className="settings-header">
        <div>

          <p className="breadcrumb">
            WORKSPACE / SETTINGS
          </p>

          <h1>
            Settings
          </h1>

          <p className="dashboard-description">
            Manage your Sentinel workspace preferences.
          </p>

        </div>
      </div>


      {/* MESSAGES */}

      {saved && (
        <div className="settings-success">
          ✓ Settings saved successfully.
        </div>
      )}

      {resetMessage && (
        <div className="settings-success">
          ✓ {resetMessage}
        </div>
      )}

      {resetError && (
        <div className="human-review-warning sar-warning">
          ⚠ {resetError}
        </div>
      )}


      {/* PROFILE */}

      <div className="settings-card">

        <div className="settings-card-header">
          <div>

            <span className="section-label">
              PROFILE
            </span>

            <h3>
              Officer Profile
            </h3>

          </div>
        </div>

        <div className="settings-form">

          <div className="settings-field">

            <label htmlFor="officer-name">
              Name
            </label>

            <input
              id="officer-name"
              type="text"
              value={
                settings.name
              }
              onChange={(event) =>
                updateSetting(
                  "name",
                  event.target.value
                )
              }
            />

          </div>

          <div className="settings-field">

            <label htmlFor="officer-email">
              Email
            </label>

            <input
              id="officer-email"
              type="email"
              value={
                settings.email
              }
              onChange={(event) =>
                updateSetting(
                  "email",
                  event.target.value
                )
              }
            />

          </div>

          <div className="settings-field">

            <label htmlFor="officer-role">
              Role
            </label>

            <input
              id="officer-role"
              type="text"
              value="Compliance Officer"
              disabled
            />

          </div>

        </div>

      </div>


      {/* NOTIFICATIONS */}

      <div className="settings-card">

        <div className="settings-card-header">
          <div>

            <span className="section-label">
              NOTIFICATIONS
            </span>

            <h3>
              Notification Preferences
            </h3>

          </div>
        </div>

        <div className="settings-options">

          <label className="settings-option">

            <div>

              <strong>
                Alert notifications
              </strong>

              <p>
                Receive notifications when new alerts require review.
              </p>

            </div>

            <input
              type="checkbox"
              checked={
                settings.alertNotifications
              }
              onChange={(event) =>
                updateSetting(
                  "alertNotifications",
                  event.target.checked
                )
              }
            />

          </label>


          <label className="settings-option">

            <div>

              <strong>
                Case updates
              </strong>

              <p>
                Receive updates when an investigation changes.
              </p>

            </div>

            <input
              type="checkbox"
              checked={
                settings.caseUpdates
              }
              onChange={(event) =>
                updateSetting(
                  "caseUpdates",
                  event.target.checked
                )
              }
            />

          </label>


          <label className="settings-option">

            <div>

              <strong>
                Email notifications
              </strong>

              <p>
                Receive important Sentinel notifications by email.
              </p>

            </div>

            <input
              type="checkbox"
              checked={
                settings.emailNotifications
              }
              onChange={(event) =>
                updateSetting(
                  "emailNotifications",
                  event.target.checked
                )
              }
            />

          </label>

        </div>

      </div>


      {/* SECURITY */}

      <div className="settings-card">

        <div className="settings-card-header">
          <div>

            <span className="section-label">
              SECURITY
            </span>

            <h3>
              Account Security
            </h3>

          </div>
        </div>

        <div className="settings-security">

          <div>

            <strong>
              Password
            </strong>

            <p>
              Authentication is not enabled in this prototype.
            </p>

          </div>

          <button
            type="button"
            className="secondary-button"
            disabled
          >
            Change Password
          </button>

        </div>


        <div className="settings-security">

          <div>

            <strong>
              Active Session
            </strong>

            <p>
              Session management is not enabled in this prototype.
            </p>

          </div>

          <button
            type="button"
            className="secondary-button"
            disabled
          >
            Sign Out
          </button>

        </div>

      </div>


      {/* PREFERENCES */}

      <div className="settings-card">

        <div className="settings-card-header">
          <div>

            <span className="section-label">
              PREFERENCES
            </span>

            <h3>
              Application Preferences
            </h3>

          </div>
        </div>


        <label className="settings-option">

          <div>

            <strong>
              Compact dashboard
            </strong>

            <p>
              Use a denser layout when reviewing alerts.
            </p>

          </div>

          <input
            type="checkbox"
            checked={
              settings.compactDashboard
            }
            onChange={(event) =>
              updateSetting(
                "compactDashboard",
                event.target.checked
              )
            }
          />

        </label>


        <label className="settings-option">

          <div>

            <strong>
              Dark mode
            </strong>

            <p>
              Use Sentinel with a darker interface for low-light environments.
            </p>

          </div>

          <input
            type="checkbox"
            checked={
              settings.darkMode
            }
            onChange={(event) =>
              updateSetting(
                "darkMode",
                event.target.checked
              )
            }
          />

        </label>

      </div>


      {/* DEMO CONTROLS */}

      <div className="settings-card">

        <div className="settings-card-header">
          <div>

            <span className="section-label">
              DEMO CONTROLS
            </span>

            <h3>
              Reset Sentinel Demo
            </h3>

          </div>
        </div>

        <div className="settings-security">

          <div>

            <strong>
              Restore Initial State
            </strong>

            <p>
              Clears generated AI results,
              saved SAR drafts, active investigation,
              officer preferences, and restores
              original case statuses.
            </p>

          </div>

          <button
            type="button"
            className="secondary-button"
            onClick={
              handleResetDemo
            }
            disabled={
              resetting
            }
          >
            {resetting
              ? "Resetting..."
              : "Reset Demo"}
          </button>

        </div>

      </div>


      {/* ACTIONS */}

      <div className="settings-actions">

        <button
          type="button"
          className="secondary-button"
          onClick={
            handleCancel
          }
          disabled={
            !hasChanges
          }
        >
          Cancel
        </button>

        <button
          type="button"
          className="analyze-button"
          onClick={
            handleSaveChanges
          }
          disabled={
            !hasChanges
          }
        >
          Save Changes
        </button>

      </div>

    </div>
  );
}

export default Settings;