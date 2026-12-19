import { useEffect, useState } from "react";

const config = {
  apiKey: "AIzaSyDFXdDRQjqrgk3Adrh45_u7euMVtIMzhhc",
  authDomain: "clinics-appointment-booking.firebaseapp.com",
  projectId: "clinics-appointment-booking",
  storageBucket: "clinics-appointment-booking.firebasestorage.app",
  messagingSenderId: "608127135996",
  appId: "1:608127135996:web:c007d68d87de95701b6779",
  measurementId: "G-2H4LJ2LS81",
};

const key = "elara.analytics";
const sdk = "https://www.gstatic.com/firebasejs/13.5.1/firebase-";
const load = (name: string) => import(/* @vite-ignore */ sdk + name + ".js");

function optedIn() {
  try {
    return localStorage.getItem(key) === "yes";
  } catch {
    return false;
  }
}

export function AnalyticsPreference() {
  const [enabled, setEnabled] = useState(optedIn);
  const [error, setError] = useState("");

  useEffect(() => {
    // Keep Google tags off forms, profiles, service pages and parameterised URLs.
    if (
      !enabled ||
      !["/about", "/guide", "/contact"].includes(location.pathname) ||
      location.search ||
      location.hash
    )
      return;

    let active = true;
    let disable: (() => void) | undefined;
    async function start() {
      const [app, analytics] = await Promise.all([
        load("app"),
        load("analytics"),
      ]);
      if (!(await analytics.isSupported()) || !active || !optedIn()) return;
      const instance = analytics.initializeAnalytics(
        app.initializeApp(config),
        {
          config: {
            page_referrer: "",
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
          },
        },
      );
      const collect = (value: boolean) =>
        analytics.setAnalyticsCollectionEnabled(instance, value);
      collect(true);
      disable = () => collect(false);
    }
    start().catch(() => {
      if (active) setError("Analytics unavailable on this browser.");
    });
    return () => {
      active = false;
      disable?.();
    };
  }, [enabled]);

  useEffect(() => {
    const sync = () => setEnabled(optedIn());
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, []);

  return (
    <div>
      <label
        style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 44 }}
      >
        <input
          style={{ width: 18, minHeight: 18, margin: 0 }}
          type="checkbox"
          checked={enabled}
          onChange={({ target }) => {
            try {
              localStorage.setItem(key, target.checked ? "yes" : "no");
              setError("");
            } catch {
              setError("Unable to save your preference.");
            }
            setEnabled(target.checked && optedIn());
          }}
        />
        Allow Google Analytics on About, Patient Guide and Contact
      </label>
      <span role="status">{error}</span>
    </div>
  );
}
