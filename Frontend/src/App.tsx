import React from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import Investigation from "./pages/Investigation";
import InvestigationsHome from "./pages/InvestigationsHome";

import SARReview from "./pages/SARReview";
import SARHome from "./pages/SARHome";

import Settings from "./pages/Settings";


type StoredSettings = {
  darkMode?: boolean;
  compactDashboard?: boolean;
};


function ApplySavedPreferences() {
  React.useEffect(() => {
    const stored =
      localStorage.getItem(
        "sentinel-settings"
      );

    if (!stored) {
      document.body.classList.remove(
        "dark-mode"
      );

      document.body.classList.remove(
        "compact-dashboard"
      );

      return;
    }

    try {
      const settings =
        JSON.parse(
          stored
        ) as StoredSettings;

      document.body.classList.toggle(
        "dark-mode",
        settings.darkMode === true
      );

      document.body.classList.toggle(
        "compact-dashboard",
        settings.compactDashboard === true
      );

    } catch {
      document.body.classList.remove(
        "dark-mode"
      );

      document.body.classList.remove(
        "compact-dashboard"
      );
    }
  }, []);

  return null;
}


function ScrollToTop() {
  const { pathname } =
    useLocation();

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}


function App() {
  return (
    <BrowserRouter>

      <ApplySavedPreferences />

      <ScrollToTop />

      <div className="app-layout">

        <Sidebar />

        <main className="main-content">

          <Routes>

            <Route
              path="/"
              element={<Dashboard />}
            />

            <Route
              path="/investigations"
              element={
                <InvestigationsHome />
              }
            />

            <Route
              path="/investigation/:caseId"
              element={
                <Investigation />
              }
            />

            <Route
              path="/sar"
              element={<SARHome />}
            />

            <Route
              path="/sar/:caseId"
              element={<SARReview />}
            />

            <Route
              path="/settings"
              element={<Settings />}
            />

          </Routes>

        </main>

      </div>

    </BrowserRouter>
  );
}

export default App;