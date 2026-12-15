import { localNow, recordLog } from "../model";
import { photo } from "../files";
import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import {
  categories,
  day,
  offset,
  pretty,
  sports,
  uid,
  weekdays,
  type Session,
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
  Photo,
  Segments,
} from "../ui";
import Routines from "./Routines";
export default function Training() {
  const [tab, setTab] = useState("Daily Log & Routines");
  return (
    <>
      <Intro
        title="Training & Habits"
        desc="Record everyday habits and build a training calendar around your next goal."
      />
      <Segments
        label="Training view"
        items={["Daily Log & Routines", "Events & AI Training Plan"]}
        value={tab}
        onChange={setTab}
      />
      {tab === "Daily Log & Routines" ? <Daily /> : <Events />}
    </>
  );
}
function Daily() {
  const { p, edit, notice } = useProfile(),
    [cat, setCat] = useState<string>(categories[0]),
    [rel, setRel] = useState("Now"),
    [title, setTitle] = useState(""),
    [meal, setMeal] = useState(""),
    [filter, setFilter] = useState("All"),
    [version, setVersion] = useState(0);
  return (
    <>
      <div className="p-columns">
        <Card>
          <Heading
            title="Quick daily log"
            desc="Choose a category and record what happened."
          />
          <Segments
            label="Log category"
            items={categories}
            value={cat}
            onChange={(v) => {
              setCat(v);
              setMeal("");
            }}
          />
          <form
            key={version}
            className="p-form"
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                at =
                  rel === "Custom"
                    ? String(f.get("custom"))
                    : localNow(rel === "−15m" ? 15 : rel === "−1h" ? 60 : 0);
              await edit((d) =>
                recordLog(
                  d,
                  {
                    id: uid(),
                    title: title.trim(),
                    category: cat,
                    at,
                    place: String(f.get("place") || ""),
                    dose: String(f.get("dose") || meal || ""),
                    photo: photo(f, "photo"),
                  },
                  f.has("pin"),
                ),
              );
              setTitle("");
              setMeal("");
              setVersion((n) => n + 1);
              notice("Entry added to activity history.");
            }}
          >
            <label className="p-field">
              {cat === "Workout"
                ? "Activity"
                : cat === "Food"
                  ? "Meal description"
                  : "Entry"}
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  cat === "Food"
                    ? "e.g. Oats, yogurt and berries"
                    : "What did you log?"
                }
              />
            </label>
            <Segments
              label="Log time"
              items={["Now", "−15m", "−1h", "Custom"]}
              value={rel}
              onChange={setRel}
            />
            {rel === "Custom" && (
              <label className="p-field">
                Date and time
                <input
                  type="datetime-local"
                  name="custom"
                  defaultValue={localNow()}
                  required
                />
              </label>
            )}
            {["Supplements", "Medicine"].includes(cat) && (
              <label className="p-field">
                Dosage
                <input name="dose" placeholder="e.g. 1 tablet" />
              </label>
            )}
            {cat === "Food" && (
              <>
                <label className="p-field">
                  Meal photo
                  <input
                    name="photo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        if (!title) setTitle("Sample mixed meal");
                        setMeal(
                          "Demo estimate · 24 g protein, 52 g carbs, 14 g fat",
                        );
                      }
                    }}
                  />
                </label>
                {meal && (
                  <label className="p-field">
                    Illustrative macros · edit before saving
                    <input
                      value={meal}
                      onChange={(e) => setMeal(e.target.value)}
                    />
                  </label>
                )}
              </>
            )}
            <label className="p-field">
              Location
              <select name="place">
                <option value="">No location</option>
                {Object.entries(p.places).map(([k, v]) => (
                  <option value={k} key={k}>
                    {k}
                    {v ? " · " + v : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="p-checkbox">
              <input type="checkbox" name="pin" /> Pin to life timeline
            </label>
            <div>
              <Btn primary type="submit">
                Save log entry
              </Btn>
            </div>
          </form>
        </Card>
        <Routines />
      </div>
      <Card>
        <Heading
          title="Activity history"
          action={
            <select
              aria-label="Filter activity history"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {["All", ...categories].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          }
        />
        {p.logs
          .filter((l) => filter === "All" || l.category === filter)
          .sort((a, b) => b.at.localeCompare(a.at))
          .map((l) => (
            <div className="p-row" key={l.id}>
              {l.photo && <Photo blob={l.photo} alt="Meal" />}
              <div className="grow">
                <strong>{l.title}</strong>
                <small>
                  {l.category} · {l.place || "No location"}{" "}
                  {l.dose && " · " + l.dose}
                </small>
              </div>
              <time>
                {pretty(l.at)} · {l.at.slice(11, 16)}
              </time>
            </div>
          ))}
        {!p.logs.some((l) => filter === "All" || l.category === filter) && (
          <Empty>
            Your matching check-ins and daily entries will appear here.
          </Empty>
        )}
      </Card>
    </>
  );
}
const discovery = [
  ["Harbour half marathon", "Running", "Sydney", "2027-05-16"],
  ["Coastal triathlon", "Triathlon", "Singapore", "2027-04-11"],
  ["Alpine gran fondo", "Cycling", "Berlin", "2027-06-20"],
  ["Indoor strength challenge", "Strength/Hyrox", "London", "2027-03-13"],
  ["Winter doubles open", "Tennis", "Delhi", "2026-12-27"],
  ["Community football cup", "Football", "London", "2027-02-21"],
  ["Spring club open", "Golf", "Pune", "2027-03-07"],
  ["City cricket series", "Cricket", "Mumbai", "2027-02-07"],
];
function Events() {
  const { p, edit } = useProfile(),
    [list, setList] = useState("My events"),
    [sport, setSport] = useState("All sports"),
    [add, setAdd] = useState(false),
    [plan, setPlan] = useState(false);
  return (
    <>
      <Card>
        <Heading
          title="Goal events"
          desc="Choose a target to anchor your plan."
          action={
            <Action onClick={() => setAdd(true)}>
              <Plus size={15} /> Custom goal event
            </Action>
          }
        />
        <div className="p-filters">
          <Segments
            label="Goal event source"
            items={["My events", "Discover"]}
            value={list}
            onChange={setList}
          />
          <select
            aria-label="Sport filter"
            value={sport}
            onChange={(e) => setSport(e.target.value)}
          >
            {["All sports", ...sports].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
        {list === "My events" ? (
          <>
            {p.goals
              .filter((g) => sport === "All sports" || g.sport === sport)
              .map((g) => (
                <div className="p-row" key={g.id}>
                  <CalendarDays size={21} />
                  <div className="grow">
                    <strong>{g.title}</strong>
                    <small>{g.sport}</small>
                  </div>
                  <time>{pretty(g.date, { year: "numeric" })}</time>
                </div>
              ))}
            {!p.goals.some(
              (g) => sport === "All sports" || g.sport === sport,
            ) && (
              <Empty>
                Discover an event or add a custom goal to start planning.
              </Empty>
            )}
          </>
        ) : (
          <>
            <p className="p-muted">Illustrative 2026–2027 event calendar.</p>
            {discovery
              .filter((g) => sport === "All sports" || g[1] === sport)
              .map(([title, s, city, date]) => {
                const exists = p.goals.some(
                  (g) => g.title === title && g.date === date,
                );
                return (
                  <div key={title} className="p-row">
                    <div className="grow">
                      <strong>{title}</strong>
                      <small>
                        {s} · {city} · {pretty(date, { year: "numeric" })}
                      </small>
                    </div>
                    <Btn
                      disabled={exists}
                      onClick={() =>
                        void edit((d) => {
                          if (
                            !d.goals.some(
                              (g) => g.title === title && g.date === date,
                            )
                          )
                            d.goals.push({ id: uid(), title, sport: s, date });
                        })
                      }
                    >
                      {exists ? "Added" : "Add goal"}
                    </Btn>
                  </div>
                );
              })}
          </>
        )}
      </Card>
      <Card>
        <Heading
          title="Training calendar"
          desc="Plan a week, move a workout or update its status."
          action={
            <Action onClick={() => setPlan(true)}>Build training plan</Action>
          }
        />
        <Calendar />
      </Card>
      {add && (
        <Dialog title="Add custom goal event" close={() => setAdd(false)}>
          <Form
            fields={[
              { name: "title", label: "Event name", required: true },
              { name: "sport", label: "Sport", options: sports },
              {
                name: "date",
                label: "Target date",
                type: "date",
                value: offset(60),
                required: true,
              },
            ]}
            submit={async (v) => {
              await edit((d) => {
                d.goals.push({
                  id: uid(),
                  title: v.title,
                  sport: v.sport,
                  date: v.date,
                });
              });
              setList("My events");
              setSport("All sports");
              setAdd(false);
            }}
          />
        </Dialog>
      )}
      {plan && (
        <Dialog title="Build training plan" close={() => setPlan(false)}>
          {p.goals.some((g) => g.date >= day()) ? (
            <PlanForm close={() => setPlan(false)} />
          ) : (
            <Empty>
              Add an upcoming goal event first.{" "}
              <Action
                onClick={() => {
                  setPlan(false);
                  setAdd(true);
                }}
              >
                Add goal
              </Action>
            </Empty>
          )}
        </Dialog>
      )}
    </>
  );
}
function PlanForm({ close }: { close: () => void }) {
  const { p, edit, notice } = useProfile(),
    goals = p.goals.filter((g) => g.date >= day());
  return (
    <form
      className="p-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget),
          goal = goals.find((g) => g.id === f.get("goal"))!,
          days = f.getAll("days").map(Number);
        if (!days.length) {
          notice("Select at least one training day.");
          return;
        }
        const hours = Number(f.get("hours")),
          level = String(f.get("level")),
          sessions: Session[] = [],
          today = day(),
          start = goal.date > offset(84) ? offset(-83, goal.date) : today;
        const span = Math.max(
            1,
            (Date.parse(goal.date) - Date.parse(start)) / 86400000,
          ),
          labels =
            goal.sport === "Running"
              ? ["Easy run", "Tempo intervals", "Long run"]
              : ["Technique session", "Conditioning", "Endurance session"];
        for (let date = start; date < goal.date; date = offset(1, date)) {
          const index = days.indexOf(new Date(date + "T12:00:00").getDay());
          if (index < 0) continue;
          const progress =
              (Date.parse(date) - Date.parse(start)) / 86400000 / span,
            phase =
              progress < 0.34 ? "Base" : progress < 0.74 ? "Build" : "Taper",
            scale =
              (phase === "Taper" ? 0.56 : phase === "Base" ? 0.67 : 0.86) *
              (level === "Beginner" ? 0.75 : level === "Experienced" ? 1 : 0.9);
          sessions.push({
            id: uid(),
            goal: goal.id,
            date,
            title: phase + " · " + labels[index % 3],
            minutes: Math.max(
              10,
              Math.round((((hours * 60) / days.length) * scale) / 5) * 5,
            ),
            status: "Planned",
          });
        }
        sessions.push({
          id: uid(),
          goal: goal.id,
          date: goal.date,
          title: goal.title,
          minutes: 0,
          status: "Race Event",
        });
        await edit((d) => {
          const retained = d.sessions.filter(
            (s) => s.goal !== goal.id || s.status === "Completed",
          );
          d.sessions = [
            ...retained,
            ...sessions.filter(
              (s) =>
                !retained.some((r) => r.goal === s.goal && r.date === s.date),
            ),
          ];
        });
        notice("Calendar updated with your sample plan.");
        close();
      }}
    >
      <p>
        Build a sample base, build and taper schedule for the final 12 weeks
        before your event.
      </p>
      <label className="p-field">
        Goal event
        <select name="goal">
          {goals.map((g) => (
            <option key={g.id} value={g.id}>
              {g.title} · {g.date}
            </option>
          ))}
        </select>
      </label>
      <label className="p-field">
        Fitness level
        <select name="level">
          {["Beginner", "Intermediate", "Experienced"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label className="p-field">
        Weekly hours
        <input
          name="hours"
          type="number"
          required
          min="4"
          max="80"
          defaultValue="5"
        />
      </label>
      <fieldset>
        <legend>Preferred training days</legend>
        <div className="p-days">
          {weekdays.map((s, i) => (
            <label key={s}>
              <input
                type="checkbox"
                name="days"
                value={i}
                defaultChecked={[2, 4, 6].includes(i)}
              />
              {s}
            </label>
          ))}
        </div>
      </fieldset>
      <Btn primary type="submit">
        Generate schedule
      </Btn>
    </form>
  );
}
function Calendar() {
  const { p, edit } = useProfile(),
    [view, setView] = useState("Week"),
    [focus, setFocus] = useState(day()),
    [active, setActive] = useState<Session | null>(null);
  const d = new Date(focus + "T12:00:00"),
    monthStart = day(new Date(d.getFullYear(), d.getMonth(), 1)),
    weekStart = offset(-((d.getDay() + 6) % 7), focus);
  const start =
      view === "Month"
        ? offset(
            -((new Date(monthStart + "T12:00:00").getDay() + 6) % 7),
            monthStart,
          )
        : view === "Week"
          ? weekStart
          : focus,
    count = view === "Month" ? 42 : view === "Week" ? 7 : 1,
    days = Array.from({ length: count }, (_, i) => offset(i, start));
  const sessions = [...p.sessions].sort((a, b) => a.date.localeCompare(b.date));
  function move(n: number) {
    if (view === "Month")
      setFocus(day(new Date(d.getFullYear(), d.getMonth() + n, 1)));
    else setFocus(offset(n * (view === "Week" ? 7 : 1), focus));
  }
  function workout(s: Session) {
    return (
      <button
        key={s.id}
        draggable
        onDragStart={(e) => e.dataTransfer.setData("text/plain", s.id)}
        className={"p-workout " + s.status.split(" ")[0].toLowerCase()}
        onClick={() => setActive(s)}
      >
        {s.title}
        {view === "Agenda" ? " · " + s.date + " · " + s.status : ""}
      </button>
    );
  }
  return (
    <>
      <Segments
        label="Calendar layout"
        items={["Month", "Week", "Day", "Agenda"]}
        value={view}
        onChange={setView}
      />
      {view !== "Agenda" ? (
        <>
          <div className="p-cal-head">
            <button
              className="p-icon"
              aria-label="Previous period"
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </button>
            <strong>
              {view === "Month"
                ? d.toLocaleDateString("en-GB", {
                    month: "long",
                    year: "numeric",
                  })
                : pretty(start) +
                  (view === "Week" ? " – " + pretty(days[6]) : "")}
            </strong>
            <button
              className="p-icon"
              aria-label="Next period"
              onClick={() => move(1)}
            >
              <ChevronRight />
            </button>
            <input
              type="date"
              aria-label="Jump to calendar date"
              value={focus}
              onChange={(e) => {
                if (e.target.value) setFocus(e.target.value);
              }}
            />
          </div>
          <div className={"p-calendar " + view.toLowerCase()}>
            {days.map((date) => (
              <div
                className={date === day() ? "current" : ""}
                key={date}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData("text/plain");
                  void edit((d) => {
                    const s = d.sessions.find((x) => x.id === id);
                    if (s) s.date = date;
                  });
                }}
              >
                <time>
                  {new Date(date + "T12:00:00").toLocaleDateString("en-GB", {
                    weekday: "short",
                    day: "numeric",
                  })}
                </time>
                {sessions.filter((s) => s.date === date).map(workout)}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="p-agenda">{sessions.map(workout)}</div>
      )}
      {!sessions.length && (
        <Empty>Generate a plan to populate your calendar.</Empty>
      )}
      {active && (
        <Dialog title="Edit workout" close={() => setActive(null)}>
          <Form
            fields={[
              {
                name: "title",
                label: "Workout",
                value: active.title,
                required: true,
              },
              {
                name: "date",
                label: "Date",
                type: "date",
                value: active.date,
                required: true,
              },
              {
                name: "status",
                label: "Status",
                value: active.status,
                options: ["Planned", "Completed", "Skipped", "Race Event"],
              },
              {
                name: "minutes",
                label: "Duration (minutes)",
                type: "number",
                min: 0,
                value: active.minutes,
                required: true,
              },
            ]}
            submit={async (v) => {
              await edit((d) => {
                const s = d.sessions.find((x) => x.id === active.id);
                if (s)
                  Object.assign(s, {
                    title: v.title,
                    date: v.date,
                    status: v.status,
                    minutes: +v.minutes,
                  });
              });
              setActive(null);
            }}
          />
        </Dialog>
      )}
    </>
  );
}
