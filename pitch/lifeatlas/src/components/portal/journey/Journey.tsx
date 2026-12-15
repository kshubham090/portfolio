import { download, photo } from "../files";
import { useRef, useState } from "react";
import {
  Archive,
  ArrowDownToLine,
  FileText,
  MapPin,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { asset } from "../../../shared";
import {
  coordinate,
  day,
  eventTypes,
  locations,
  markerInfo,
  pretty,
  uid,
  type RecordFile,
  type Marker,
} from "../model";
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
  Segments,
  Toggle,
} from "../ui";
import { ingest } from "./ingest";
const views = [
  "Timeline",
  "Biomarker Trends",
  "Geographic & Body Map",
  "File Vault",
] as const;
export default function Journey() {
  const { p, edit, notice } = useProfile(),
    [view, setView] = useState<(typeof views)[number]>("Timeline"),
    [search, setSearch] = useState(""),
    [category, setCategory] = useState("All"),
    [add, setAdd] = useState(false),
    [busy, setBusy] = useState(false),
    [drag, setDrag] = useState(false),
    [when, setWhen] = useState(day()),
    ref = useRef<HTMLInputElement>(null);
  const available = p.files.filter((f) => !f.archived),
    events = p.events
      .filter((e) => !e.file || available.some((f) => f.id === e.file))
      .sort((a, b) => b.date.localeCompare(a.date));
  async function upload(files: FileList | null) {
    if (!files?.length || busy) return;
    setBusy(true);
    try {
      for (const f of Array.from(files)) {
        const r = await ingest(f, when || day());
        await edit((d) => {
          d.files.push(r.original);
          d.events.push(r.event);
          d.markers.push(...r.markers);
        });
        notice(
          f.name + " saved · " + r.markers.length + " biomarkers extracted.",
        );
      }
    } catch (e) {
      notice(e instanceof Error ? e.message : "Upload failed. Try again.");
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }
  const matches = events.filter(
    (e) =>
      (category === "All" || e.category === category) &&
      (e.title + " " + e.place + " " + e.note)
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      <Intro
        title="Journey & Records"
        desc="Follow the connection between life events, lab results and original records."
      />
      <div
        className={"p-upload " + (drag ? "over" : "")}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void upload(e.dataTransfer.files);
        }}
      >
        <span className="p-icon-tile">
          <Upload size={20} />
        </span>
        <div className="grow">
          <strong>Upload a lab, genetic PDF or record</strong>
          <small>
            Drop a sample PDF, CSV or image. Originals stay in this browser.
          </small>
        </div>
        <label className="p-small-label">
          Record date
          <input
            type="date"
            value={when}
            required
            onChange={(e) => setWhen(e.target.value)}
          />
        </label>
        <Btn onClick={() => ref.current?.click()} disabled={busy}>
          {busy ? "Reading file…" : "Choose files"}
        </Btn>
        <input
          hidden
          ref={ref}
          type="file"
          multiple
          accept=".pdf,.csv,.txt,image/*,.dcm"
          onChange={(e) => void upload(e.target.files)}
        />
      </div>
      <Segments
        label="Records view"
        items={views}
        value={view}
        onChange={setView}
      />
      {view === "Timeline" && (
        <Card>
          <Heading
            title="Life timeline"
            desc="Your records and milestones in chronological order."
            action={
              <Action onClick={() => setAdd(true)}>
                <Plus size={15} /> Add timeline entry
              </Action>
            }
          />
          <div className="p-filters">
            <input
              type="search"
              aria-label="Search timeline"
              placeholder="Search timeline"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              aria-label="Timeline category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {["All", ...eventTypes].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="p-timeline">
            {matches.map((e) => (
              <article key={e.id}>
                <time>{pretty(e.date, { year: "numeric" })}</time>
                <div>
                  <small>
                    {e.category}
                    {e.place ? " · " + e.place : ""}
                    {e.end ? " · through " + pretty(e.end) : ""}
                  </small>
                  <h3>{e.title}</h3>
                  {e.note && <p>{e.note}</p>}
                  <Toggle
                    label={e.shared ? "Shared with care team" : "Private"}
                    on={e.shared}
                    change={() =>
                      void edit((d) => {
                        const row = d.events.find((x) => x.id === e.id);
                        if (row) row.shared = !row.shared;
                      })
                    }
                  />
                  {e.file && (
                    <Action
                      onClick={() => {
                        const f = available.find((f) => f.id === e.file);
                        if (f) download(f.blob, f.name);
                      }}
                    >
                      Original file
                    </Action>
                  )}
                </div>
              </article>
            ))}
          </div>
          {!matches.length && (
            <Empty>
              {events.length
                ? "No entries match these filters."
                : "Add a milestone or upload your first record to start your timeline."}
            </Empty>
          )}
        </Card>
      )}
      {view === "Biomarker Trends" && <Trends files={available} />}
      {view === "Geographic & Body Map" && <Maps />}
      {view === "File Vault" && <Vault />}
      {add && (
        <Dialog title="Add timeline entry" close={() => setAdd(false)}>
          <Form
            fields={[
              { name: "title", label: "Event name", required: true },
              { name: "category", label: "Category", options: eventTypes },
              {
                name: "date",
                label: "Start date",
                type: "date",
                value: day(),
                required: true,
              },
              { name: "end", label: "End date (optional)", type: "date" },
              {
                name: "place",
                label: "City or latitude, longitude",
                list: Object.keys(locations),
              },
              {
                name: "mood",
                label: "Mood · poor (1) to excellent (5)",
                type: "range",
                min: 1,
                max: 5,
                value: 3,
              },
              { name: "note", label: "Notes", type: "textarea" },
              {
                name: "attachment",
                label: "Attach original (optional)",
                type: "file",
                accept: ".pdf,.csv,.txt,image/*",
              },
            ]}
            submit={async (v, f) => {
              if (v.end && v.end < v.date)
                throw Error("End date must follow the start date.");
              const file = photo(f, "attachment") as File | undefined,
                attachment = file ? await ingest(file, v.date) : null;
              await edit((d) => {
                if (attachment) {
                  d.files.push(attachment.original);
                  d.markers.push(...attachment.markers);
                }
                d.events.push({
                  id: uid(),
                  title: v.title,
                  date: v.date,
                  end: v.end,
                  category: v.category,
                  place: v.place,
                  mood: +v.mood,
                  note: v.note,
                  shared: false,
                  file: attachment?.original.id,
                });
              });
              setAdd(false);
            }}
          />
        </Dialog>
      )}
    </>
  );
}
function Trends({ files }: { files: RecordFile[] }) {
  const { p, edit } = useProfile(),
    [name, setName] = useState("ApoB"),
    [add, setAdd] = useState(false);
  const rows = p.markers
    .filter((m) => m.name === name && files.some((f) => f.id === m.file))
    .sort((a, b) => a.date.localeCompare(b.date));
  const info = markerInfo[name],
    range = info.range
      .match(/\d+(?:\.\d+)?/g)!
      .slice(0, 2)
      .map(Number);
  const lo = Math.min(range[0], ...rows.map((r) => r.value)) * 0.9,
    hi = Math.max(range[1], ...rows.map((r) => r.value)) * 1.05,
    y = (v: number) => 105 - ((v - lo) / (hi - lo)) * 90;
  const first = rows[0] ? Date.parse(rows[0].date) : 0,
    last = rows.at(-1) ? Date.parse(rows.at(-1)!.date) : 0,
    x = (r: Marker) =>
      first === last
        ? 260
        : 26 + (468 * (Date.parse(r.date) - first)) / (last - first);
  const notes = p.events.filter(
    (e) =>
      e.category === "Health" &&
      e.date >= rows[0]?.date &&
      e.date <= rows.at(-1)!.date,
  );
  return (
    <Card>
      <Heading
        title="Biomarker trends"
        desc="Review each result alongside its original report."
        action={
          files.length > 0 && (
            <Action onClick={() => setAdd(true)}>Review or add result</Action>
          )
        }
      />
      <Segments
        label="Biomarker"
        items={Object.keys(markerInfo)}
        value={name}
        onChange={setName}
      />
      {rows.length ? (
        <>
          <div className="p-metric">
            {rows.at(-1)!.value} <small>{info.unit}</small>
          </div>
          <p className="p-muted">
            Illustrative reference interval · {info.range}. Use the interval on
            your report.
          </p>
          <svg
            className="p-biomarker"
            viewBox="0 0 520 124"
            role="img"
            aria-label={name + " results and example reference interval"}
          >
            <rect
              x="0"
              y={y(range[1])}
              width="520"
              height={y(range[0]) - y(range[1])}
              fill="#deeee3"
            />
            <polyline
              points={rows.map((r) => x(r) + "," + y(r.value)).join(" ")}
              fill="none"
              stroke="#3b6ea5"
              strokeWidth="3"
            />
            {rows.map((r, i) => (
              <circle key={i} cx={x(r)} cy={y(r.value)} r="5" fill="#234f7a">
                <title>
                  {r.date} · {r.value} {r.unit}
                </title>
              </circle>
            ))}
          </svg>
          {rows.map((r, i) => (
            <div className="p-row" key={i}>
              <time>{pretty(r.date, { year: "numeric" })}</time>
              <strong className="grow">
                {r.value} {r.unit}
              </strong>
              <Action
                onClick={() => {
                  const f = files.find((f) => f.id === r.file)!;
                  download(f.blob, f.name);
                }}
              >
                Report
              </Action>
            </div>
          ))}
          {notes.map((n) => (
            <small key={n.id}>
              {pretty(n.date)} · {n.title}
            </small>
          ))}
        </>
      ) : (
        <Empty>
          Upload a report with {name} or enter a value from a saved original.
        </Empty>
      )}
      {add && (
        <Dialog title="Review biomarker result" close={() => setAdd(false)}>
          <form
            className="p-form"
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget),
                id = String(data.get("file")),
                file = files.find((f) => f.id === id)!;
              await edit((d) => {
                d.markers = d.markers.filter(
                  (m) => !(m.file === id && m.name === name),
                );
                d.markers.push({
                  file: id,
                  name,
                  date: file.date,
                  unit: info.unit,
                  value: Number(data.get("value")),
                });
              });
              setAdd(false);
            }}
          >
            <label className="p-field">
              Original report
              <select name="file">
                {files.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} · {f.date}
                  </option>
                ))}
              </select>
            </label>
            <label className="p-field">
              {name} ({info.unit})
              <input type="number" name="value" min="0" step="any" required />
            </label>
            <Btn primary type="submit">
              Save reviewed result
            </Btn>
          </form>
        </Dialog>
      )}
    </Card>
  );
}
function Vault() {
  const { p, edit } = useProfile(),
    [tab, setTab] = useState("Active"),
    [search, setSearch] = useState(""),
    [remove, setRemove] = useState(""),
    rows = p.files.filter(
      (f) =>
        !!f.archived === (tab === "Trash") &&
        f.name.toLowerCase().includes(search.toLowerCase()),
    );
  return (
    <Card>
      <Heading
        title="File vault"
        desc="Keep the original alongside every structured result. Trash retains files for 30 days."
      />
      <div className="p-filters">
        <Segments
          label="Vault folder"
          items={["Active", "Trash"]}
          value={tab}
          onChange={setTab}
        />
        <input
          type="search"
          aria-label="Search file vault"
          placeholder="Find a file"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {rows.map((f) => (
        <div key={f.id} className="p-row">
          <FileText size={20} />
          <div className="grow">
            <strong>{f.name}</strong>
            <small>
              {f.kind} · {pretty(f.date)}
            </small>
          </div>
          <button
            className="p-icon"
            aria-label={"Download " + f.name}
            onClick={() => download(f.blob, f.name)}
          >
            <ArrowDownToLine size={17} />
          </button>
          <button
            className="p-icon"
            aria-label={(f.archived ? "Restore " : "Archive ") + f.name}
            onClick={() =>
              void edit((d) => {
                const x = d.files.find((r) => r.id === f.id);
                if (x) x.archived = x.archived ? undefined : Date.now();
              })
            }
          >
            {f.archived ? <RotateCcw size={17} /> : <Archive size={17} />}
          </button>
          {f.archived && (
            <button
              className="p-icon"
              aria-label={"Delete " + f.name}
              onClick={() => setRemove(f.id)}
            >
              <Trash2 size={17} />
            </button>
          )}
        </div>
      ))}
      {!rows.length && (
        <Empty>
          {tab === "Trash"
            ? "Trash is empty."
            : "Your uploaded originals appear here."}
        </Empty>
      )}
      {remove && (
        <Dialog
          title="Permanently delete this file?"
          close={() => setRemove("")}
        >
          <p>
            This removes the original and its linked results and timeline
            entries from this demo profile.
          </p>
          <Btn onClick={() => setRemove("")}>Keep file</Btn>{" "}
          <Btn
            primary
            onClick={async () => {
              await edit((d) => {
                d.files = d.files.filter((f) => f.id !== remove);
                d.markers = d.markers.filter((m) => m.file !== remove);
                d.events = d.events.filter((e) => e.file !== remove);
              });
              setRemove("");
            }}
          >
            Delete permanently
          </Btn>
        </Dialog>
      )}
    </Card>
  );
}
function Maps() {
  const { p } = useProfile(),
    [place, setPlace] = useState(""),
    [system, setSystem] = useState("Cardiovascular");
  const events = p.events.filter(
      (e) =>
        coordinate(e.place) &&
        (!e.file || p.files.some((f) => f.id === e.file && !f.archived)),
    ),
    places = [...new Set(events.map((e) => e.place))],
    selected = places.includes(place) ? place : places[0];
  const systems = ["Cardiovascular", "Musculoskeletal", "Metabolic"],
    v = p.vitals.at(-1),
    records = p.markers.filter((m) =>
      p.files.some((f) => f.id === m.file && !f.archived),
    );
  const values =
    system === "Cardiovascular"
      ? [
          v && "Resting heart rate · " + v.rhr + " bpm",
          ...records
            .filter((m) => m.name === "ApoB")
            .slice(-1)
            .map((m) => "ApoB · " + m.value + " " + m.unit),
        ]
      : system === "Musculoskeletal"
        ? [
            v && "Training load · " + v.load + " points",
            ...p.logs
              .filter((l) => l.category === "Workout")
              .slice(0, 1)
              .map((l) => "Recent workout · " + l.title),
          ]
        : records
            .filter((m) => m.name === "HbA1c")
            .slice(-1)
            .map((m) => "HbA1c · " + m.value + " " + m.unit);
  return (
    <div className="p-columns equal">
      <Card>
        <Heading
          title="Geographic milestones"
          desc="Select a location to see its linked events."
        />
        {places.length ? (
          <>
            <div className="p-world">
              <img src={asset("world-land.svg")} alt="World land map" />
              {places.map((s) => {
                const [lat, lon] = coordinate(s)!;
                return (
                  <button
                    key={s}
                    aria-label={"Show events in " + s}
                    aria-pressed={s === selected}
                    style={{
                      left: (lon + 180) / 3.6 + "%",
                      top: (90 - lat) / 1.8 + "%",
                    }}
                    onClick={() => setPlace(s)}
                  >
                    <MapPin size={17} />
                  </button>
                );
              })}
            </div>
            <select
              aria-label="Select mapped location"
              value={selected}
              onChange={(e) => setPlace(e.target.value)}
            >
              {places.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            {events
              .filter((e) => e.place === selected)
              .map((e) => (
                <div className="p-row" key={e.id}>
                  {pretty(e.date)} · {e.title}
                </div>
              ))}
          </>
        ) : (
          <Empty>
            Add a city from the location suggestions or coordinates to map a
            milestone.
          </Empty>
        )}
      </Card>
      <Card>
        <Heading
          title="Body systems"
          desc="Select a system to inspect related signals."
        />
        <div className="p-body-map">
          <svg
            viewBox="0 0 110 180"
            aria-label="Interactive anatomical system overlay"
          >
            <g fill="#cfdbd4" stroke="#a6bbae" strokeWidth="1.5">
              <circle cx="55" cy="20" r="13" />
              <path d="M46 35 Q55 40 64 35 L78 42 92 91 84 95 68 58 65 94 70 111 67 167 57 167 55 121 51 167 41 167 40 111 45 95 42 58 26 95 18 91 33 42Z" />
            </g>
            {systems.map((s, i) => (
              <g
                key={s}
                tabIndex={0}
                role="button"
                aria-label={"Inspect " + s}
                onFocus={() => setSystem(s)}
                onMouseEnter={() => setSystem(s)}
                onClick={() => setSystem(s)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setSystem(s);
                }}
                fill={s === system ? "#245f68" : "#759f90"}
              >
                <ellipse
                  cx={[59, 61, 53][i]}
                  cy={[53, 131, 79][i]}
                  rx={[6, 4, 9][i]}
                  ry={[7, 17, 8][i]}
                />
              </g>
            ))}
          </svg>
          <div>
            <select
              aria-label="Body system"
              value={system}
              onChange={(e) => setSystem(e.target.value)}
            >
              {systems.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            {values.some(Boolean) ? (
              values.filter(Boolean).map((t) => <p key={String(t)}>{t}</p>)
            ) : (
              <p>No linked signals yet.</p>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
