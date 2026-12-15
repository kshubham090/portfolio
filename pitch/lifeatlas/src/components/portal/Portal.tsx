import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  HeartPulse,
  LayoutGrid,
  Link2,
  Mic,
  Settings2,
  Sparkles,
  Users,
} from "lucide-react";
import { Brand } from "../../shared";
import { hubs, type Hub, type Mode } from "./model";
import { ProfileProvider } from "./store";
import { useProfile } from "./profile";
import Today from "./today/Today";
import Journey from "./journey/Journey";
import Training from "./training/Training";
import Passport from "./passport/Passport";
import Care from "./care-team/Care";
import Settings from "./Settings";
import Capture from "./Capture";
import Copilot from "./eon/Copilot";
import "./portal.css";
const icons = {
  today: LayoutGrid,
  journey: BookOpen,
  training: Activity,
  passport: HeartPulse,
  "care-team": Users,
};
const short = {
  today: "Today",
  journey: "Records",
  training: "Training",
  passport: "Passport",
  "care-team": "Care team",
};
const base = import.meta.env.BASE_URL + "portal/";
function urlHub(): Hub {
  const path = location.pathname.split("/").filter(Boolean).at(-1) || "today";
  return Object.hasOwn(hubs, path) ? (path as Hub) : "today";
}
function Workspace() {
  const { p, mode, setMode } = useProfile(),
    [hub, setHub] = useState<Hub>(urlHub),
    [modal, setModal] = useState(""),
    [prompt, setPrompt] = useState({ text: "", sequence: 0 }),
    focus = useRef<HTMLElement>(null);
  function go(next: Hub) {
    if (next !== hub) {
      history.pushState({}, "", base + next);
      setHub(next);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    focus.current?.focus({ preventScroll: true });
  }
  function ask(text: string) {
    setPrompt((old) => ({ text, sequence: old.sequence + 1 }));
    setModal("eon");
  }
  useEffect(() => {
    document.title = hubs[hub] + " · LifeAtlas Portal Preview";
  }, [hub]);
  useEffect(() => {
    const pop = () => {
        setHub(urlHub());
        setModal("");
      },
      key = (e: KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          if (!document.querySelector("dialog[open]")) setModal("capture");
        }
      };
    window.addEventListener("popstate", pop);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("popstate", pop);
      window.removeEventListener("keydown", key);
    };
  }, []);
  const click = (e: React.MouseEvent<HTMLAnchorElement>, h: Hub) => {
    if (
      !e.ctrlKey &&
      !e.metaKey &&
      !e.shiftKey &&
      !e.altKey &&
      e.button === 0
    ) {
      e.preventDefault();
      go(h);
    }
  };
  return (
    <div className={"portal-shell " + (p.theme === "Dusk" ? "dusk" : "")}>
      <a className="p-skip" href="#portal-main">
        Skip to workspace
      </a>
      <aside className="p-rail">
        <Brand dark />
        <div className="p-rail-caption">Personal workspace</div>
        <nav aria-label="Portal hubs">
          {(Object.keys(hubs) as Hub[]).map((h) => {
            const Icon = icons[h];
            return (
              <a
                href={base + h}
                key={h}
                aria-current={h === hub ? "page" : undefined}
                onClick={(e) => click(e, h)}
              >
                <Icon size={19} strokeWidth={1.6} />
                <span className="p-long">{hubs[h]}</span>
                <span className="p-short">{short[h]}</span>
              </a>
            );
          })}
        </nav>
        <div className="p-rail-bottom">
          <button onClick={() => setModal("Integrations")}>
            <Link2 size={17} /> Integrations
          </button>
          <button onClick={() => setModal("Account & Security")}>
            <Settings2 size={17} /> Settings
          </button>
          <a href={import.meta.env.BASE_URL}>
            <ArrowLeft size={16} /> Back to homepage
          </a>
        </div>
      </aside>
      <div className="p-workspace">
        <header className="p-utility">
          <div className="p-breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={14} />
            <b>{hubs[hub]}</b>
          </div>
          <div className="p-utilities">
            <select
              className="p-mode"
              aria-label="Demo data mode"
              value={mode}
              onChange={(e) => {
                setModal("");
                setMode(e.target.value as Mode);
              }}
            >
              <option value="sample">Sample Longevity Profile</option>
              <option value="fresh">Fresh Account</option>
            </select>
            <button
              className="p-utility-btn"
              aria-label="Quick capture"
              title="Quick capture (⌘K / Ctrl K)"
              onClick={() => setModal("capture")}
            >
              <Mic size={16} />
              <span>Capture</span>
              <kbd>⌘K</kbd>
            </button>
            <button
              className="p-eon-trigger"
              aria-label={
                modal === "eon" ? "Close EON Copilot panel" : "Open EON Copilot"
              }
              onClick={() => (modal === "eon" ? setModal("") : ask(""))}
            >
              <Sparkles size={16} />
              <span>EON</span>
            </button>
            <button
              className="p-account"
              aria-label="Profile and settings"
              title="Profile and settings"
              onClick={() => setModal("Account & Security")}
            >
              {p.identity.name ? (
                p.identity.name
                  .split(" ")
                  .slice(0, 2)
                  .map((s) => s[0])
                  .join("")
              ) : (
                <Settings2 size={17} />
              )}
            </button>
          </div>
        </header>
        <main id="portal-main" className="p-main" tabIndex={-1} ref={focus}>
          {p.role.startsWith("Practitioner") && (
            <div className="p-note">
              Practitioner workspace preview · viewing the personal member
              experience.
            </div>
          )}
          {hub === "today" ? (
            <Today
              go={go}
              settings={() => setModal("Integrations")}
              ask={ask}
            />
          ) : hub === "journey" ? (
            <Journey />
          ) : hub === "training" ? (
            <Training />
          ) : hub === "passport" ? (
            <Passport />
          ) : (
            <Care />
          )}
          <footer className="p-footnote">
            <span>LifeAtlas · Independent portal preview</span>
            <a href={import.meta.env.BASE_URL}>
              Homepage pitch <ArrowUpRight size={13} />
            </a>
          </footer>
        </main>
      </div>
      {modal === "capture" ? (
        <Capture close={() => setModal("")} />
      ) : modal === "eon" ? (
        <Copilot
          key={prompt.sequence}
          initial={prompt.text}
          close={() => setModal("")}
          go={go}
        />
      ) : modal ? (
        <Settings initial={modal} close={() => setModal("")} />
      ) : null}
    </div>
  );
}
export default function Portal() {
  return (
    <ProfileProvider>
      <Workspace />
    </ProfileProvider>
  );
}
