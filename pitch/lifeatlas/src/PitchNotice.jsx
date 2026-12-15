import React, { useLayoutEffect, useRef } from "react";
import { asset } from "./shared";
import release from "../release.json";

const acceptanceKey = "lifeatlas-pitch-accepted-v1";
// A standalone build uses its release snapshot. The hosted pitch uses the server's cutoff.
const expiresAt = document.querySelector("script[data-lifeatlas-lifecycle]")?.dataset.expiresAt ?? release.expiresAt;
const lastOpenInstant = new Date(Date.parse(expiresAt) - 1);
const deadline = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata", dateStyle: "long", timeStyle: "short",
}).format(lastOpenInstant);

export default function PitchNotice() {
  const dialog = useRef(null);
  useLayoutEffect(() => {
    let accepted = false;
    try { accepted = sessionStorage.getItem(acceptanceKey) === expiresAt; } catch {}
    if (!accepted) dialog.current.showModal();
  }, []);

  function proceed() {
    try { sessionStorage.setItem(acceptanceKey, expiresAt); } catch {}
    dialog.current.close();
  }

  function decline(event) {
    event?.preventDefault();
    location.assign("https://shubham.cv/");
  }

  return (
    <dialog ref={dialog} className="pitch-notice" aria-labelledby="pitch-title" aria-describedby="pitch-description pitch-deadline" onCancel={decline}>
      <img className="pitch-brand" src={asset("lifeatlas-logo.svg")} alt="LifeAtlas design preview" width="168" height="32" />
      <h2 id="pitch-title">A new look for LifeAtlas.</h2>
      <p id="pitch-description">Explore an independent design proposal for the LifeAtlas homepage and personal health portal. The portal uses fictional profiles and saves demo edits in this browser.</p>
      <p id="pitch-deadline" className="pitch-deadline">Preview extended through <strong><time dateTime={lastOpenInstant.toISOString()}>{deadline} IST</time></strong>.</p>
      <p className="pitch-indexing">Search engines are instructed not to index this preview.</p>
      <div className="pitch-actions">
        <button className="button" onClick={proceed} autoFocus>Agree and proceed</button>
        <a className="pitch-decline" href="https://shubham.cv/">Decline</a>
      </div>
    </dialog>
  );
}
