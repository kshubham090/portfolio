import { starters } from "../model";
import { useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Footprints,
  HeartPulse,
  Moon,
  Sun,
  Watch,
  Check,
  ChevronRight,
  X,
} from "lucide-react";
import { day, pretty, type Hub, type Profile } from "../model";
import { useProfile } from "../profile";
import { Action, Btn, Card, Dialog, Heading, Intro, Spark } from "../ui";
import Routines from "../training/Routines";
function readiness(p: Profile) {
  const v = p.vitals.at(-1);
  return v
    ? Math.min(
        99,
        Math.max(
          1,
          Math.round(
            50 + v.hrv * 0.32 + (v.sleep - 6) * 7 - (v.rhr - 56) * 0.5,
          ),
        ),
      )
    : null;
}
export default function Today({
  go,
  settings,
  ask,
}: {
  go: (h: Hub) => void;
  settings: () => void;
  ask: (x: string) => void;
}) {
  const { p, edit, mode } = useProfile(),
    [insight, setInsight] = useState(false),
    last = p.vitals.at(-1),
    score = readiness(p),
    window = p.vitals.slice(-30);
  const steps = [
    {
      label: "Connect a wearable",
      done: !!Object.keys(p.devices).length,
      run: settings,
    },
    {
      label: "Upload a blood panel or genetic report",
      done: p.files.some((f) => !f.archived),
      run: () => go("journey"),
    },
    {
      label: "Set your health baseline or goal event",
      done: p.baseline || !!p.goals.length,
      run: () => go("passport"),
    },
  ];
  return (
    <>
      <Intro
        title={
          "Good " +
          (new Date().getHours() < 12
            ? "morning"
            : new Date().getHours() < 17
              ? "afternoon"
              : "evening") +
          (p.identity.name ? ", " + p.identity.name.split(" ")[0] : "") +
          "."
        }
        desc={pretty(day(), { weekday: "long", year: "numeric" })}
      />
      <div className="p-today-grid">
        <section className="p-brief">
          <div className="p-brief-art" aria-hidden="true" />
          <div className="p-brief-copy">
            <div className="p-eyeline">
              <Sun size={16} /> Daily longevity briefing
            </div>
            <h2>
              {last
                ? "Your recovery is holding steady."
                : "Your first briefing starts here."}
            </h2>
            <p>
              {last
                ? "Rest and energy look steady across the sample week. Balance your training load with recovery and leave time for focused work."
                : "Connect a sample device to explore how sleep, activity and recovery come together in your daily briefing."}
            </p>
            <button onClick={() => (last ? setInsight(true) : settings())}>
              {last ? "Read weekly insight" : "Connect a device"}{" "}
              <ArrowUpRight size={15} />
            </button>
          </div>
          <div className="p-readiness">
            <svg viewBox="0 0 112 112" aria-hidden>
              <circle
                cx="56"
                cy="56"
                r="47"
                fill="none"
                stroke="#ffffff69"
                strokeWidth="5"
              />
              <circle
                cx="56"
                cy="56"
                r="47"
                fill="none"
                stroke="white"
                strokeWidth="5"
                strokeDasharray={String(2.953 * (score ?? 0)) + " 296"}
                strokeLinecap="round"
                transform="rotate(-90 56 56)"
              />
            </svg>
            <div>
              <b>{score ?? "—"}</b>
              <span>Readiness</span>
            </div>
          </div>
        </section>
        <div className="p-vital-strip">
          {[
            {
              title: "Sleep",
              value: last ? last.sleep + " h" : "—",
              Icon: Moon,
            },
            {
              title: "Heart rate variability",
              value: last ? last.hrv + " ms" : "—",
              Icon: HeartPulse,
            },
            {
              title: "Steps",
              value: last ? last.steps.toLocaleString() : "—",
              Icon: Footprints,
            },
          ].map(({ title, value, Icon }) => (
            <div key={title}>
              <Icon size={19} />
              <div>
                <small>{title}</small>
                <strong>{value}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>
      {mode === "fresh" && !p.checklistHidden && steps.some((s) => !s.done) && (
        <Card>
          <Heading
            title="Make this workspace yours"
            desc={
              steps.filter((s) => s.done).length + " of 3 setup steps complete"
            }
            action={
              <button
                className="p-icon"
                aria-label="Dismiss setup"
                onClick={() =>
                  void edit((d) => {
                    d.checklistHidden = true;
                  })
                }
              >
                <X size={17} />
              </button>
            }
          />
          {steps.map((s) => (
            <button key={s.label} className="p-list-action" onClick={s.run}>
              {s.done ? <Check size={16} /> : <span className="p-dot" />}
              {s.label}
              <ChevronRight size={16} />
            </button>
          ))}
        </Card>
      )}
      <div className="p-columns">
        <Card>
          <Heading
            title="Longitudinal signals"
            desc="Your last 30 daily observations"
            action={<Activity size={19} />}
          />
          {window.length ? (
            <div className="p-signals">
              {(
                [
                  { name: "HRV", key: "hrv", unit: "ms" },
                  { name: "Sleep consistency", key: "consistency", unit: "%" },
                  { name: "Training load", key: "load", unit: "pts" },
                  { name: "Resting heart rate", key: "rhr", unit: "bpm" },
                ] as const
              ).map((s) => (
                <div key={s.key}>
                  <small>{s.name}</small>
                  <strong>
                    {last![s.key]} <em>{s.unit}</em>
                  </strong>
                  <Spark
                    values={window.map((v) => v[s.key])}
                    labels={window.map((v) => pretty(v.date))}
                    unit={s.unit}
                    label={s.name}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-inline-preview">
              <Watch />
              <p>
                HRV, sleep consistency, training load and resting heart rate
                appear here when you connect a device.
              </p>
              <Btn onClick={settings}>Connect device</Btn>
            </div>
          )}
        </Card>
        <Routines today />
      </div>
      <Card>
        <Heading
          title="Ask EON"
          desc="Explore the records behind your briefing."
        />
        <div className="p-wrap">
          {starters.map((s) => (
            <Action key={s} onClick={() => ask(s)}>
              {s}
            </Action>
          ))}
        </div>
      </Card>
      {insight && (
        <Dialog side title="Weekly insight" close={() => setInsight(false)}>
          <p>
            Your last seven wearable observations compared with the preceding
            seven.
          </p>
          {(["hrv", "sleep", "rhr", "load"] as const).map((k, i) => {
            const avg = (a: typeof window) =>
              a.reduce((s, v) => s + v[k], 0) / a.length;
            const a = window.slice(-7),
              b = window.slice(-14, -7);
            return (
              <div className="p-row" key={k}>
                <div className="grow">
                  <strong>
                    {
                      [
                        "Heart rate variability",
                        "Sleep",
                        "Resting heart rate",
                        "Training load",
                      ][i]
                    }
                  </strong>
                  <small>
                    Previous week {b.length ? avg(b).toFixed(1) : "—"}
                  </small>
                </div>
                <b>
                  {a.length ? avg(a).toFixed(1) : "—"}{" "}
                  {["ms", "h", "bpm", "pts"][i]}
                </b>
              </div>
            );
          })}
          <Btn
            onClick={() => {
              setInsight(false);
              ask(starters[0]);
            }}
          >
            Discuss with EON
          </Btn>
        </Dialog>
      )}
    </>
  );
}
