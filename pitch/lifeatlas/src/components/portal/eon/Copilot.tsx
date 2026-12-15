import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  ArrowUp,
  PanelRightClose,
  Maximize2,
  Minimize2,
  Sparkles,
} from "lucide-react";
import { day, pretty, uid, type Profile } from "../model";
import { useProfile } from "../profile";
import { Btn, Dialog, Voice } from "../ui";
import { starters } from "../model";
function context(p: Profile) {
  const markers = p.markers.filter((m) =>
      p.files.some((f) => f.id === m.file && !f.archived),
    ),
    v = p.vitals.slice(-30);
  return {
    vitals: v,
    markers,
    medications: p.meds.map((m) => m.name),
    goals: p.goals.map((g) => ({ name: g.title, date: g.date })),
    planned: p.sessions
      .filter((s) => s.date >= day() && s.status === "Planned")
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5),
    routines: p.routines.map((r) => r.title),
  };
}
function localReply(text: string, p: Profile) {
  const q = text.toLowerCase(),
    ctx = context(p),
    last = ctx.vitals.at(-1),
    prev =
      p.chat
        .filter((m) => m.by === "You")
        .at(-1)
        ?.text.toLowerCase() || "",
    topic =
      /^(why|how so|tell me more|and|what about|explain that|compare|what changed)/.test(
        q,
      )
        ? q + " " + prev
        : q;
  if (/doctor|appointment|question/.test(topic)) {
    const lab = ctx.markers.at(-1);
    return {
      text:
        "You could bring these questions to your next visit.\n\n1. " +
        (lab
          ? "How should I interpret my " +
            lab.name +
            " result of " +
            lab.value +
            " " +
            lab.unit +
            " from " +
            pretty(lab.date) +
            "?"
          : "Which baseline measurements would be helpful for me?") +
        "\n2. " +
        (ctx.medications.length
          ? "Should we review my recorded medications and supplements together?"
          : "Which medications or symptoms should I track?") +
        "\n3. What change would warrant a follow-up?",
      action: "Save visit questions",
    };
  }
  const labName = Object.keys({
    ApoB: 1,
    "Vitamin D": 1,
    HbA1c: 1,
    "hs-CRP": 1,
  }).find((k) => topic.includes(k.toLowerCase()));
  if (labName || /lab|blood|biomarker/.test(topic)) {
    const key = labName || ctx.markers[0]?.name,
      rows = ctx.markers
        .filter((m) => m.name === key)
        .sort((a, b) => a.date.localeCompare(b.date)),
      latest = rows.at(-1),
      prior = rows.at(-2);
    return {
      text: latest
        ? (prior
            ? key +
              " moved from " +
              prior.value +
              " " +
              prior.unit +
              " on " +
              pretty(prior.date) +
              " to "
            : "Your recorded " + key + " is ") +
          latest.value +
          " " +
          latest.unit +
          " on " +
          pretty(latest.date) +
          ". Compare these numbers with the reference intervals on your original reports and discuss their meaning with your clinician."
        : "Upload a sample report in Journey & Records to compare biomarker results.",
    };
  }
  if (/training|run|load|plan|goal/.test(topic)) {
    const s = ctx.planned[0];
    return {
      text: s
        ? "Your next planned session is " +
          s.title +
          " on " +
          pretty(s.date) +
          " (" +
          s.minutes +
          " minutes). " +
          (last
            ? "Your latest recorded sleep is " + last.sleep + " hours. "
            : "") +
          "Use the calendar to reschedule or mark a session skipped if your availability changes."
        : "Choose a goal event and preferred training days to build a sample schedule.",
      action: "Open training",
    };
  }
  if (/medic|supplement|routine|magnesium/.test(topic))
    return {
      text: ctx.medications.length
        ? "Your passport lists " +
          ctx.medications.join(", ") +
          ". Use the medication editor to review doses and sync a routine. A clinician can help with any changes."
        : "Your passport has no medication entries. You can record an existing medication and sync it with your daily routine.",
      action: "Open passport",
    };
  if (/hrv|sleep|recover|energy|rest|vital|brief|week/.test(topic)) {
    if (!last)
      return {
        text: "There are no wearable observations in this profile yet. Connect a sample feed in Settings to explore recovery trends.",
      };
    const recent = ctx.vitals.slice(-7),
      older = ctx.vitals.slice(-14, -7),
      avg = (vs: typeof recent) =>
        vs.reduce((s, v) => s + v.hrv, 0) / vs.length;
    return {
      text:
        "Your latest HRV is " +
        last.hrv +
        " ms. The last seven observations averaged " +
        avg(recent).toFixed(1) +
        " ms" +
        (older.length
          ? ", compared with " +
            avg(older).toFixed(1) +
            " ms over the previous week"
          : "") +
        ". Your most recent sleep duration was " +
        last.sleep +
        " hours. Look at the pattern alongside training and how you feel.",
    };
  }
  return {
    text: "I can use this profile to compare wearable recovery, explain a recorded lab trend, review a training goal or prepare visit questions. Which record would you like to explore?",
  };
}
type ModelSession = {
  prompt: (s: string) => Promise<string>;
  destroy: () => void;
};
type LocalModel = {
  availability: () => Promise<string>;
  create: (o: {
    initialPrompts: { role: string; content: string }[];
  }) => Promise<ModelSession>;
};
export default function Copilot({
  initial,
  close,
  go,
}: {
  initial: string;
  close: () => void;
  go: (h: "training" | "passport") => void;
}) {
  const { p, edit, notice } = useProfile(),
    [q, setQ] = useState(""),
    [busy, setBusy] = useState(false),
    [wide, setWide] = useState(false),
    [device, setDevice] = useState(false),
    ref = useRef(false),
    end = useRef<HTMLDivElement>(null),
    block = useRef(false),
    c = context(p);
  useEffect(() => {
    const model = (window as unknown as { LanguageModel?: LocalModel })
      .LanguageModel;
    if (model)
      void model
        .availability()
        .then((s) => setDevice(s === "available"))
        .catch(() => {});
  }, []);
  async function send(text: string) {
    if (!text.trim() || block.current) return;
    block.current = true;
    setBusy(true);
    setQ("");
    const fallback = localReply(text, p);
    let answer = fallback;
    try {
      const model = (window as unknown as { LanguageModel?: LocalModel })
        .LanguageModel;
      if (device && model) {
        let session: ModelSession | undefined;
        try {
          session = await model.create({
            initialPrompts: [
              {
                role: "system",
                content:
                  "Explain fictional health records in plain language. Use only supplied values. Do not diagnose or prescribe. If data is missing say so. Keep responses under 120 words.",
              },
            ],
          });
          const reply = await session.prompt(
            JSON.stringify({
              records: c,
              conversation: p.chat.slice(-6),
              question: text,
            }),
          );
          if (reply.trim()) answer = { ...fallback, text: reply };
        } catch {
          /* The local record guide remains available. */
        } finally {
          session?.destroy();
        }
      }
      await edit((d) =>
        d.chat.push({ by: "You", text }, { by: "EON", ...answer }),
      );
    } catch {
      notice("The conversation could not be saved.");
    } finally {
      block.current = false;
      setBusy(false);
    }
  }
  const runInitial = useEffectEvent(send);
  useEffect(() => {
    if (initial && !ref.current) {
      ref.current = true;
      void runInitial(initial);
    }
  }, [initial]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [p.chat.length]);
  async function act(action: string, text: string) {
    if (action === "Open training" || action === "Open passport") {
      close();
      go(action === "Open training" ? "training" : "passport");
      return;
    }
    await edit((d) => {
      if (!d.events.some((e) => e.note === text))
        d.events.push({
          id: uid(),
          title: "Questions for my next appointment",
          date: day(),
          category: "Health",
          place: "",
          mood: 3,
          note: text,
          shared: false,
        });
    });
    notice("Visit questions saved to your timeline.");
  }
  const [room, setRoom] = useState(
    () => matchMedia("(min-width:1180px)").matches,
  );
  useEffect(() => {
    const query = matchMedia("(min-width:1180px)"),
      change = () => setRoom(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  const docked = room && !wide;
  useEffect(() => {
    if (!docked) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]"))
        close();
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [docked, close]);
  const body = (
    <>
      <div className="p-copilot-tools">
        <span className="p-eyeline">
          <Sparkles size={15} />
          {device ? "On-device AI" : "Local demo guide"}
        </span>
        <button
          className="p-icon"
          aria-label={wide ? "Dock panel" : "Expand panel"}
          onClick={() => setWide(!wide)}
        >
          {wide ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>
      </div>
      <small>Reading this profile</small>
      <div className="p-context">
        {[
          c.vitals.length + " days of vitals",
          new Set(c.markers.map((m) => m.file)).size + " lab panels",
          c.medications.length + " medications",
        ].map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      <div className="p-chat" aria-live="polite">
        {p.chat.map((m, i) => (
          <div key={i} className={"p-bubble " + (m.by === "You" ? "user" : "")}>
            <small>{m.by}</small>
            <p>{m.text}</p>
            {m.action && (
              <Btn onClick={() => void act(m.action!, m.text)}>{m.action}</Btn>
            )}
          </div>
        ))}
        {!p.chat.length && (
          <div className="p-starters">
            {starters.map((s) => (
              <Btn key={s} onClick={() => void send(s)}>
                {s}
              </Btn>
            ))}
          </div>
        )}
        <div ref={end} />
      </div>
      <form
        className="p-form"
        onSubmit={(e) => {
          e.preventDefault();
          void send(q);
        }}
      >
        <label className="p-field">
          Ask about your records
          <textarea
            value={q}
            required
            onChange={(e) => setQ(e.target.value)}
            placeholder="How has my recovery changed?"
          />
        </label>
        <div className="p-wrap">
          <Voice
            append={(s) => setQ((a) => [a, s].filter(Boolean).join(" "))}
          />
          <Btn type="submit" primary disabled={busy}>
            {busy ? "Reading…" : "Ask EON"}
            <ArrowUp size={15} />
          </Btn>
        </div>
      </form>
    </>
  );
  return docked ? (
    <aside className="p-eon-dock" aria-label="EON Copilot">
      <header>
        <h2>EON Copilot</h2>
        <button
          className="p-icon"
          aria-label="Close EON Copilot"
          onClick={close}
        >
          <PanelRightClose size={18} />
        </button>
      </header>
      <div className="p-dialog-content">{body}</div>
    </aside>
  ) : (
    <Dialog side={!wide} title="EON Copilot" close={close}>
      {body}
    </Dialog>
  );
}
