import React, { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import Home from "./Home";
import PitchNotice from "./PitchNotice";
import "./styles.css";
const Portal = lazy(() => import("./components/portal/Portal"));
const path = location.pathname.slice(
  import.meta.env.BASE_URL.replace(/\/$/, "").length,
);
if (location.pathname.startsWith("/dashboard"))
  history.replaceState({}, "", import.meta.env.BASE_URL);
const inside = /^\/portal(?:\/|$)/.test(path);
createRoot(document.getElementById("root")).render(
  <>
    <Suspense fallback={<div role="status">Opening workspace…</div>}>
      {inside ? <Portal /> : <Home />}
    </Suspense>
    <PitchNotice />
  </>,
);
