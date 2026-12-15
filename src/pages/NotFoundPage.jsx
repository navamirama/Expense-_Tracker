import React from "react";
import { Link } from "react-router-dom";
import PublicPageLayout from "../components/PublicPageLayout";

const NotFoundPage = () => (
  <PublicPageLayout
    eyebrow="Error 404"
    title="Page not found"
    description="This page does not exist, or its address has changed."
    seoTitle="Page not found - TrackExpense"
  >
    <div className="flex flex-wrap gap-3">
      <Link
        to="/"
        className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Go to the home page
      </Link>
      <Link
        to="/dashboard"
        className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
      >
        Open the dashboard
      </Link>
    </div>
  </PublicPageLayout>
);

export default NotFoundPage;
