import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

const STORAGE_KEY = "expenseTrackCookiePreferences";

const defaultPreferences = {
  essential: true,
  analytics: false,
  ads: false,
  personalization: false,
};

const CookieConsentBanner = () => {
  const [mounted, setMounted] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showManage, setShowManage] = useState(false);
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [bannerHeight, setBannerHeight] = useState(0);
  const bannerRef = useRef(null);
  const isOpen = mounted && showBanner;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        setShowBanner(true);
        setPreferences(defaultPreferences);
      } else {
        const parsed = JSON.parse(saved);
        setPreferences({
          ...defaultPreferences,
          ...parsed,
          essential: true,
        });
      }
    } catch {
      setShowBanner(true);
    } finally {
      setMounted(true);
    }
  }, []);

  useLayoutEffect(() => {
    if (!isOpen || !bannerRef.current) return undefined;

    const banner = bannerRef.current;
    const updateHeight = () => setBannerHeight(banner.offsetHeight);

    // Measure before the first paint, then follow later size changes
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(banner);
    return () => observer.disconnect();
  }, [isOpen]);

  const savePreferences = (nextPreferences) => {
    const resolvedPreferences = {
      ...defaultPreferences,
      ...nextPreferences,
      essential: true,
      updatedAt: new Date().toISOString(),
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(resolvedPreferences));
    } catch {
      // Storage is blocked or full: close the banner now and ask again next visit
    }
    setPreferences(resolvedPreferences);
    setShowBanner(false);
    setShowManage(false);
  };

  const preferenceRows = useMemo(
    () => [
      {
        key: "essential",
        title: "Essential cookies",
        description: "Required for login state, security, and basic site functionality.",
        locked: true,
      },
      {
        key: "analytics",
        title: "Analytics cookies",
        description: "Helps measure page usage and improve the product experience.",
      },
      {
        key: "ads",
        title: "Advertising cookies",
        description: "Supports Google AdSense or similar partners for relevant ads.",
      },
      {
        key: "personalization",
        title: "Personalization cookies",
        description: "Stores presentation preferences and non-essential customizations.",
      },
    ],
    []
  );

  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* Space below the page, so nothing stays hidden behind the banner */}
      <div aria-hidden="true" style={{ height: bannerHeight }} />
      <div ref={bannerRef} className="fixed inset-x-0 bottom-0 z-[70] px-3 pb-3 sm:px-6">
        <div className="mx-auto max-w-5xl max-h-[70vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-[0_20px_70px_rgba(15,23,42,0.22)]">
          <div className={`p-4 ${showManage ? "space-y-4" : "gap-6 lg:flex lg:items-center lg:justify-between"}`}>
            <div>
              <h2 className="text-base font-bold text-slate-900">Cookie preferences</h2>
              <p className="mt-1 text-sm text-slate-600">
                Essential cookies are always on. Optional cookies stay off unless you accept them.
              </p>
              <div className="mt-1 flex flex-wrap gap-3 text-sm">
                <Link to="/privacy-policy" className="font-medium text-indigo-700 hover:text-indigo-800">
                  Privacy Policy
                </Link>
                <Link to="/cookies" className="font-medium text-indigo-700 hover:text-indigo-800">
                  Cookies Policy
                </Link>
              </div>
            </div>

            <div className={showManage ? "" : "mt-3 shrink-0 lg:mt-0"}>
              {showManage ? (
                <div className="space-y-4">
                  {preferenceRows.map((item) => (
                    <label key={item.key} className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">{item.title}</p>
                        <p className="text-xs leading-5 text-slate-500">{item.description}</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={Boolean(preferences[item.key])}
                        disabled={item.locked}
                        onChange={(event) =>
                          setPreferences((current) => ({
                            ...current,
                            [item.key]: event.target.checked,
                          }))
                        }
                        className="mt-1 h-4 w-4 accent-indigo-600"
                      />
                    </label>
                  ))}

                  <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                    <button
                      onClick={() => savePreferences(preferences)}
                      className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      Save Preferences
                    </button>
                    <button
                      onClick={() => setShowManage(false)}
                      className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Back
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      savePreferences({
                        essential: true,
                        analytics: true,
                        ads: true,
                        personalization: true,
                      })
                    }
                    className="rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Accept all
                  </button>
                  <button
                    onClick={() => savePreferences(defaultPreferences)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Reject optional
                  </button>
                  <button
                    onClick={() => setShowManage(true)}
                    className="rounded-xl border border-indigo-200 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    Manage
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CookieConsentBanner;
