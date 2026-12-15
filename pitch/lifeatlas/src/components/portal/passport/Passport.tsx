import { download, photo } from "../files";
import { useState } from "react";
import { HeartPulse, Printer, Share2, Plus } from "lucide-react";
import { day, pretty, uid } from "../model";
import { useProfile } from "../profile";
import {
  Action,
  Btn,
  Card,
  Dialog,
  Empty,
  Form,
  Heading,
  Intro,
  Photo,
} from "../ui";
const domains = ["Physical", "Psychological", "Social", "Environmental"];
const indicators = [
  "How comfortable are you with your energy and mobility?",
  "How would you rate your mood and ability to focus?",
  "How supported do you feel by the people around you?",
  "How well does your daily environment support your health?",
];
const clinical = [
  ["dob", "Birth date"],
  ["sex", "Sex assigned at birth"],
  ["height", "Height"],
  ["weight", "Weight"],
  ["birthplace", "Birthplace"],
  ["nationality", "Nationality"],
  ["timezone", "Time zone"],
  ["smoking", "Smoking"],
  ["alcohol", "Alcohol"],
];
const emergency = [
  ["blood", "Blood group"],
  ["allergies", "Critical allergies"],
  ["antidotes", "Antidotes on record"],
  ["conditions", "Chronic conditions"],
  ["contact", "Emergency contact"],
];
function age(dob: string) {
  const now = new Date(),
    birth = new Date(dob + "T12:00:00");
  return (
    now.getFullYear() -
    birth.getFullYear() -
    Number(
      now.getMonth() < birth.getMonth() ||
        (now.getMonth() === birth.getMonth() &&
          now.getDate() < birth.getDate()),
    )
  );
}
export default function Passport() {
  const { p, edit, notice } = useProfile(),
    [modal, set] = useState(""),
    [units, setUnits] = useState("Metric"),
    id = p.identity,
    metric = units === "Metric";
  const selected = p.assessments.at(-1),
    prior = p.assessments.at(-2),
    med = p.meds.find((m) => m.id === modal);
  function measure(k: string) {
    if (!id[k]) return "Add detail";
    if (k === "height") {
      const inches = Math.round(+id[k] / 2.54);
      return metric
        ? id[k] + " cm"
        : Math.floor(inches / 12) + " ft " + (inches % 12) + " in";
    }
    if (k === "weight")
      return metric ? id[k] + " kg" : Math.round(+id[k] * 2.20462262) + " lb";
    return k === "dob"
      ? pretty(id[k], { year: "numeric" }) + " · age " + age(id[k])
      : id[k];
  }
  async function share() {
    const text = [
      id.name || "Personal health passport",
      ...emergency.map(([k, label]) => label + " — " + (id[k] || "Unrecorded")),
    ].join("\n");
    try {
      if (navigator.share)
        await navigator.share({ title: "Emergency card", text });
      else
        download(
          new Blob([text], { type: "text/plain" }),
          "Emergency-card.txt",
        );
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        notice("Sharing unavailable. Use Print card to save a copy.");
    }
  }
  return (
    <>
      <Intro
        title="Health Passport"
        desc="A single profile for your clinical information, emergency contacts and quality of life."
      />
      <section className="p-emergency">
        <div className="p-heading">
          <div>
            <div className="p-eyeline">
              <HeartPulse size={17} /> Emergency card
            </div>
            <h2>{id.name || "Your emergency summary"}</h2>
          </div>
          <Action onClick={() => set("emergency")}>Edit card</Action>
        </div>
        <dl>
          {emergency.map(([k, title]) => (
            <div key={k}>
              <dt>{title}</dt>
              <dd>{id[k] || "Unrecorded"}</dd>
            </div>
          ))}
        </dl>
        <div className="p-wrap p-no-print">
          <Btn onClick={() => window.print()}>
            <Printer size={15} /> Print card
          </Btn>
          <Btn onClick={() => void share()}>
            <Share2 size={15} /> Share card
          </Btn>
        </div>
      </section>
      <div className="p-columns equal">
        <Card>
          <Heading
            title="Clinical profile"
            action={
              <Action onClick={() => set("clinical")}>Edit baseline</Action>
            }
          />
          <label className="p-small-label">
            Display units
            <select value={units} onChange={(e) => setUnits(e.target.value)}>
              <option>Metric</option>
              <option>Imperial</option>
            </select>
          </label>
          <dl className="p-definition">
            {clinical.map(([k, label]) => (
              <div key={k}>
                <dt>{label}</dt>
                <dd>{measure(k)}</dd>
              </div>
            ))}
            {["Female", "Intersex"].includes(id.sex) && (
              <div>
                <dt>Pregnancy / lactation</dt>
                <dd>{id.pregnancy || "Unrecorded"}</dd>
              </div>
            )}
          </dl>
        </Card>
        <Card>
          <Heading
            title="Life balance"
            desc="Your four-domain quality-of-life baseline."
            action={<Action onClick={() => set("assessment")}>Assess</Action>}
          />
          {selected ? (
            <>
              <Radar current={selected.values} previous={prior?.values} />
              <div className="p-chart-key">
                <span>Current · {pretty(selected.date)}</span>
                {prior && <span>Prior · {pretty(prior.date)}</span>}
              </div>
              <p className="p-note">
                EON reflection ·{" "}
                {domains[selected.values.indexOf(Math.min(...selected.values))]}{" "}
                is your lowest-rated domain. Choose one small change to revisit
                at your next check-in.
              </p>
            </>
          ) : (
            <Empty>
              Rate four areas of daily life to see your first baseline.
            </Empty>
          )}
        </Card>
      </div>
      <Card>
        <Heading
          title="Medications & supplements"
          action={
            <Action onClick={() => set("med")}>
              <Plus size={15} /> Add medication
            </Action>
          }
        />
        {p.meds.map((m) => (
          <div className="p-row" key={m.id}>
            {m.photo && <Photo blob={m.photo} alt={m.name} />}
            <div className="grow">
              <strong>{m.name}</strong>
              <small>
                {m.dose} · {m.frequency} time{m.frequency === 1 ? "" : "s"} per
                day · {m.schedule}
                {m.routine ? " · Synced to routines" : ""}
              </small>
            </div>
            <Action onClick={() => set(m.id)}>Edit</Action>
          </div>
        ))}
        {!p.meds.length && (
          <Empty>
            Add a medication or supplement and optionally sync a daily check-in.
          </Empty>
        )}
      </Card>
      {modal === "emergency" && (
        <Dialog title="Edit emergency card" close={() => set("")}>
          <Form
            fields={emergency.map(([name, label]) => ({
              name,
              label,
              value: id[name],
            }))}
            submit={async (v) => {
              await edit((d) => Object.assign(d.identity, v));
              set("");
            }}
          />
        </Dialog>
      )}
      {modal === "clinical" && (
        <Clinical close={() => set("")} imperial={!metric} />
      )}
      {modal === "assessment" && (
        <Dialog title="Life balance assessment" close={() => set("")}>
          <Form
            fields={domains.map((name, i) => ({
              name,
              label: name + " · " + indicators[i],
              options: [
                "1 · Very low",
                "2 · Low",
                "3 · Moderate",
                "4 · Good",
                "5 · Excellent",
              ],
              value: [
                "1 · Very low",
                "2 · Low",
                "3 · Moderate",
                "4 · Good",
                "5 · Excellent",
              ][(selected?.values[i] ?? 3) - 1],
            }))}
            submit={async (v) => {
              await edit((d) => {
                d.assessments.push({
                  date: day(),
                  values: domains.map((k) => parseInt(v[k])),
                });
                d.baseline = true;
              });
              set("");
            }}
          />
        </Dialog>
      )}
      {(modal === "med" || med) && (
        <Dialog
          title={med ? "Edit medication" : "Add medication"}
          close={() => set("")}
        >
          <Form
            fields={[
              { name: "name", label: "Name", required: true, value: med?.name },
              {
                name: "dose",
                label: "Dosage",
                required: true,
                value: med?.dose,
              },
              {
                name: "frequency",
                label: "Times per day",
                type: "number",
                min: 1,
                max: 24,
                required: true,
                value: med?.frequency ?? 1,
              },
              {
                name: "schedule",
                label: "Daily check-in time",
                type: "time",
                required: true,
                value: med?.schedule ?? "08:00",
              },
              {
                name: "photo",
                label: "Pill photo (optional)",
                type: "file",
                accept: "image/*",
              },
            ]}
            submit={async (v, f) => {
              await edit((d) => {
                const old = d.meds.find((m) => m.id === med?.id),
                  saved = {
                    id: old?.id ?? uid(),
                    name: v.name,
                    dose: v.dose,
                    frequency: +v.frequency,
                    schedule: v.schedule,
                    photo: photo(f, "photo") ?? old?.photo,
                    routine: old?.routine,
                  };
                if (f.has("sync")) {
                  let r = d.routines.find((r) => r.id === saved.routine);
                  if (!r) {
                    r = {
                      id: uid(),
                      title: "",
                      category: "Medicine",
                      time: "",
                      days: [0, 1, 2, 3, 4, 5, 6],
                      done: [],
                    };
                    d.routines.push(r);
                  }
                  r.title = v.name;
                  r.time = v.schedule;
                  saved.routine = r.id;
                } else if (saved.routine) {
                  d.routines = d.routines.filter((r) => r.id !== saved.routine);
                  saved.routine = undefined;
                }
                if (old) Object.assign(old, saved);
                else d.meds.push(saved);
                d.events.push({
                  id: uid(),
                  title: (old ? "Updated " : "Recorded ") + saved.name,
                  date: day(),
                  category: "Health",
                  place: "",
                  mood: 3,
                  note: [saved.dose, saved.schedule].join(" · "),
                  shared: false,
                });
              });
              set("");
            }}
          >
            <label className="p-checkbox">
              <input
                name="sync"
                type="checkbox"
                defaultChecked={!!med?.routine}
              />{" "}
              Sync a daily routine at this time
            </label>
          </Form>
        </Dialog>
      )}
    </>
  );
}
function Clinical({
  close,
  imperial,
}: {
  close: () => void;
  imperial: boolean;
}) {
  const { p, edit } = useProfile(),
    id = p.identity,
    [sex, setSex] = useState(id.sex || ""),
    incoming = imperial && id.height ? Math.round(+id.height / 2.54) : 0;
  return (
    <Dialog title="Edit clinical baseline" close={close}>
      <Form
        fields={[
          {
            name: "dob",
            label: "Birth date",
            type: "date",
            max: day(),
            value: id.dob,
          },
          {
            name: "height",
            label: imperial ? "Height (feet)" : "Height (cm)",
            type: "number",
            min: 0,
            step: imperial ? 1 : 0.1,
            value: imperial
              ? incoming
                ? Math.floor(incoming / 12)
                : ""
              : id.height,
          },
          ...(imperial
            ? [
                {
                  name: "inches",
                  label: "Additional inches",
                  type: "number",
                  min: 0,
                  max: 11,
                  value: incoming % 12,
                },
              ]
            : []),
          {
            name: "weight",
            label: imperial ? "Weight (lb)" : "Weight (kg)",
            type: "number",
            min: 0,
            step: 0.1,
            value:
              imperial && id.weight
                ? +(+id.weight * 2.20462262).toFixed(1)
                : id.weight,
          },
          ...clinical
            .slice(4)
            .map(([name, label]) => ({ name, label, value: id[name] })),
        ]}
        submit={async (v, f) => {
          if (
            !Object.values(v).some(
              (x) => x.trim() && x !== "0" && x !== id.timezone,
            )
          )
            throw Error("Add at least one baseline detail.");
          const updated: Record<string, string> = {
            ...v,
            sex,
            pregnancy: ["Female", "Intersex"].includes(sex)
              ? String(f.get("pregnancy") || "")
              : "",
          };
          if (imperial) {
            updated.height =
              v.height || v.inches
                ? String(
                    +(
                      (+(v.height || 0) * 12 + +(v.inches || 0)) *
                      2.54
                    ).toFixed(1),
                  )
                : "";
            updated.weight = v.weight
              ? String(+(+v.weight / 2.20462262).toFixed(1))
              : "";
          }
          delete (updated as Record<string, string>).inches;
          await edit((d) => {
            Object.assign(d.identity, updated);
            d.baseline = true;
          });
          close();
        }}
      >
        <label className="p-field">
          Sex assigned at birth
          <select
            name="sex"
            value={sex}
            onChange={(e) => setSex(e.target.value)}
          >
            {["", "Female", "Male", "Intersex", "Prefer not to say"].map(
              (s) => (
                <option value={s} key={s}>
                  {s || "Choose an option"}
                </option>
              ),
            )}
          </select>
        </label>
        {["Female", "Intersex"].includes(sex) && (
          <label className="p-field">
            Pregnancy / lactation
            <select name="pregnancy" defaultValue={id.pregnancy}>
              {[
                "",
                "Pregnant",
                "Lactating",
                "Neither",
                "Prefer not to say",
              ].map((s) => (
                <option key={s} value={s}>
                  {s || "Choose an option"}
                </option>
              ))}
            </select>
          </label>
        )}
      </Form>
    </Dialog>
  );
}
function Radar({
  current,
  previous,
}: {
  current: number[];
  previous?: number[];
}) {
  const axes = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ],
    points = (v: number[]) =>
      axes
        .map(([x, y], i) => 145 + x * v[i] * 13 + "," + (99 + y * v[i] * 13))
        .join(" ");
  return (
    <svg
      className="p-radar"
      role="img"
      aria-label={domains
        .map((x, i) => x + " " + current[i] + " of 5")
        .join(", ")}
      viewBox="0 0 290 198"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <polygon
          key={n}
          points={points([n, n, n, n])}
          fill="none"
          stroke="#cfdbd5"
        />
      ))}
      {previous && (
        <polygon
          points={points(previous)}
          stroke="#8c9c92"
          strokeDasharray="4 3"
          fill="none"
          strokeWidth="2"
        />
      )}
      <polygon
        points={points(current)}
        fill="#3b6ea52b"
        stroke="#3b6ea5"
        strokeWidth="2"
      />
      {domains.map((s, i) => (
        <text
          key={s}
          x={[145, 215, 145, 75][i]}
          y={[23, 103, 185, 103][i]}
          textAnchor={(["middle", "start", "middle", "end"] as const)[i]}
        >
          {s}
        </text>
      ))}
    </svg>
  );
}
