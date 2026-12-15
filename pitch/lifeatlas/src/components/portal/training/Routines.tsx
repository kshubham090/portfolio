import { useState } from "react";
import { Check, Plus, Pencil, Trash2 } from "lucide-react";
import {
  categories,
  day,
  toggleRoutine,
  uid,
  weekdays,
  type Routine,
} from "../model";
import { useProfile } from "../profile";
import { Action, Btn, Card, Dialog, Empty, Form, Heading } from "../ui";
export default function Routines({ today = false }: { today?: boolean }) {
  const { p, edit } = useProfile(),
    [form, setForm] = useState<Routine | "new" | null>(null);
  const existing = form && form !== "new" ? form : undefined,
    rows = p.routines
      .filter((r) => !today || r.days.includes(new Date().getDay()))
      .sort((a, b) => a.time.localeCompare(b.time));
  const active = new Set(p.routines.flatMap((r) => r.done));
  let streak = 0;
  const date = new Date();
  if (!active.has(day(date))) date.setDate(date.getDate() - 1);
  while (active.has(day(date))) {
    streak++;
    date.setDate(date.getDate() - 1);
  }
  return (
    <Card>
      <Heading
        title={today ? "Today's routines" : "Recurring routines"}
        desc={
          today
            ? streak
              ? streak + "-day check-in streak"
              : "Check in to start a streak"
            : "Scheduled routines also appear on Today."
        }
        action={
          <Action onClick={() => setForm("new")}>
            <Plus size={14} /> Add routine
          </Action>
        }
      />
      {rows.length ? (
        rows.map((r) => (
          <div className="p-row" key={r.id}>
            <button
              className={"p-check " + (r.done.includes(day()) ? "done" : "")}
              aria-label={"Check in " + r.title}
              aria-pressed={r.done.includes(day())}
              onClick={() => void edit((d) => toggleRoutine(d, r.id))}
            >
              {r.done.includes(day()) && <Check size={15} />}
            </button>
            <div className="grow">
              <strong>{r.title}</strong>
              <small>
                {r.category} ·{" "}
                {today
                  ? r.time
                  : r.days.length === 7
                    ? "Daily at " + r.time
                    : r.days.map((i) => weekdays[i]).join(", ") +
                      " · " +
                      r.time}
              </small>
            </div>
            {!today && (
              <button
                className="p-icon"
                aria-label={"Edit " + r.title}
                onClick={() => setForm(r)}
              >
                <Pencil size={16} />
              </button>
            )}
          </div>
        ))
      ) : (
        <Empty>Add your first routine to schedule a check-in.</Empty>
      )}
      {form && (
        <Dialog
          title={existing ? "Edit routine" : "Add routine"}
          close={() => setForm(null)}
        >
          <Form
            fields={[
              {
                name: "title",
                label: "Routine name",
                value: existing?.title,
                required: true,
              },
              {
                name: "category",
                label: "Category",
                options: categories,
                value: existing?.category,
              },
              {
                name: "time",
                label: "Time",
                type: "time",
                required: true,
                value: existing?.time ?? "08:00",
              },
            ]}
            submit={async (v, f) => {
              const days = f.getAll("days").map(Number);
              if (!days.length) throw Error("Choose at least one day.");
              await edit((d) => {
                const r = d.routines.find((x) => x.id === existing?.id);
                const changed = {
                  title: v.title.trim(),
                  category: v.category,
                  time: v.time,
                  days,
                };
                if (r) Object.assign(r, changed);
                else d.routines.push({ ...changed, id: uid(), done: [] });
              });
              setForm(null);
            }}
          >
            <fieldset>
              <legend>Scheduled days</legend>
              <div className="p-days">
                {weekdays.map((s, i) => (
                  <label key={s}>
                    <input
                      type="checkbox"
                      value={i}
                      name="days"
                      defaultChecked={
                        existing ? existing.days.includes(i) : true
                      }
                    />
                    {s}
                  </label>
                ))}
              </div>
            </fieldset>
          </Form>
          {existing && (
            <Btn
              onClick={async () => {
                await edit((d) => {
                  d.routines = d.routines.filter((r) => r.id !== existing.id);
                  d.meds.forEach((m) => {
                    if (m.routine === existing.id) delete m.routine;
                  });
                });
                setForm(null);
              }}
            >
              <Trash2 size={14} /> Remove routine
            </Btn>
          )}
        </Dialog>
      )}
    </Card>
  );
}
