import { useState } from "react";
import { categories, locations, day, offset, uid } from "./model";
import { useProfile } from "./profile";
import { Btn, Dialog, Voice } from "./ui";
import { recordLog, localNow } from "./model";
function parse(text: string) {
  const place =
    Object.keys(locations).find((k) =>
      text.toLowerCase().includes(k.toLowerCase()),
    ) ??
    text.match(/\bin ([A-Z][a-z]+(?: [A-Z][a-z]+)?)/)?.[1] ??
    "";
  const yesterday = /yesterday/i.test(text),
    date =
      (text.match(/\b\d{4}-\d{2}-\d{2}\b/) || [])[0] ||
      (yesterday ? offset(-1) : day()),
    t = text.match(/\bat\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i);
  const hour = t
      ? t[3]
        ? (+t[1] % 12) + (t[3].toLowerCase() === "pm" ? 12 : 0)
        : +t[1]
      : null,
    time =
      t && hour !== null && hour < 24
        ? String(hour).padStart(2, "0") + ":" + (t[2] || "00")
        : localNow().slice(11);
  return text
    .split(
      /\s+(?:and|then)\s+(?=ran|run|cycled|rode|took|ate|walked|swam|trained|felt|logged)/i,
    )
    .map((s) => ({
      title: s.trim(),
      category: /vitamin|supplement|magnesium|creatine/i.test(s)
        ? "Supplements"
        : /took|tablet|medic/i.test(s)
          ? "Medicine"
          : /ran|run|cycled|rode|workout|walk|swam|train/i.test(s)
            ? "Workout"
            : /ate|meal|breakfast|lunch|dinner/i.test(s)
              ? "Food"
              : "Note / Symptom",
      dose: s.match(/\b\d+(?:\.\d+)?\s*(?:iu|mg|mcg|tablet[s]?)\b/i)?.[0] || "",
      at: date + "T" + time,
      place,
    }));
}
export default function Capture({ close }: { close: () => void }) {
  const { edit, notice } = useProfile(),
    [text, setText] = useState(""),
    [rows, setRows] = useState<ReturnType<typeof parse>>([]);
  return (
    <Dialog title="Quick capture" close={close}>
      {!rows.length ? (
        <form
          className="p-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) setRows(parse(text));
          }}
        >
          <label className="p-field">
            What happened?
            <textarea
              autoFocus
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Took Vitamin D3 and ran 6 km in Noida at 7am"
            />
          </label>
          <Voice
            append={(s) => setText((x) => [x, s].filter(Boolean).join(" "))}
          />
          <Btn primary type="submit">
            Review entries
          </Btn>
        </form>
      ) : (
        <form
          className="p-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            await edit((d) => {
              rows.forEach((_, i) =>
                recordLog(
                  d,
                  {
                    id: uid(),
                    title: String(data.get("title" + i)),
                    category: String(data.get("category" + i)),
                    at: String(data.get("at" + i)),
                    dose: String(data.get("dose" + i)),
                    place: String(data.get("place" + i)),
                  },
                  data.has("pin" + i),
                ),
              );
            });
            notice(rows.length + " entries saved.");
            close();
          }}
        >
          {rows.map((r, i) => (
            <fieldset key={i}>
              <legend>Entry {i + 1}</legend>
              {(["title", "category", "at", "dose", "place"] as const).map(
                (k, j) => (
                  <label className="p-field" key={k}>
                    {
                      [
                        "Description",
                        "Category",
                        "Date and time",
                        "Dosage",
                        "Location",
                      ][j]
                    }
                    {k === "category" ? (
                      <select name={k + i} defaultValue={r[k]}>
                        {categories.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        required={k === "title" || k === "at"}
                        type={k === "at" ? "datetime-local" : "text"}
                        name={k + i}
                        defaultValue={r[k]}
                      />
                    )}
                  </label>
                ),
              )}
              <label className="p-checkbox">
                <input type="checkbox" name={"pin" + i} /> Pin to life timeline
              </label>
            </fieldset>
          ))}
          <div className="p-wrap">
            <Btn onClick={() => setRows([])}>Edit original</Btn>
            <Btn primary type="submit">
              Confirm and save
            </Btn>
          </div>
        </form>
      )}
    </Dialog>
  );
}
