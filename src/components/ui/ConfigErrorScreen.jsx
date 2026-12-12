import React from "react";

const ConfigErrorScreen = ({ message }) => {
  return (
    <main className="config-error-screen">
      <section className="config-error-card">
        <span className="config-error-eyebrow">Configuration error</span>
        <h1>Firebase is not set up yet</h1>
        <p>{message}</p>
        <p className="config-error-help">
          Copy <code>.env.example</code> to <code>.env</code>, add the values
          from your own Firebase project and restart the app. The README has the
          steps.
        </p>
      </section>
    </main>
  );
};

export default ConfigErrorScreen;
