import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type FormEvent,
} from "react";
import { ArrowUpRight, Check, X, Mic, MicOff } from "lucide-react";

export function Card({
  children,
  cls = "",
}: {
  children: ReactNode;
  cls?: string;
}) {
  return <section className={"p-card " + cls}>{children}</section>;
}
export function Heading({
  title,
  desc,
  action,
}: {
  title: string;
  desc?: string;
  action?: ReactNode;
}) {
  return (
    <div className="p-heading">
      <div>
        <h2>{title}</h2>
        {desc && <p>{desc}</p>}
      </div>
      {action}
    </div>
  );
}
export function Intro({
  title,
  desc,
  action,
}: {
  title: string;
  desc: string;
  action?: ReactNode;
}) {
  return (
    <div className="p-intro">
      <div>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
      {action}
    </div>
  );
}
export function Btn({
  children,
  onClick,
  primary = false,
  disabled = false,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  primary?: boolean;
  disabled?: boolean;
  type?: "submit" | "button";
}) {
  return (
    <button
      type={type}
      className={"p-btn" + (primary ? " primary" : "")}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
export function Action({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button className="p-action" onClick={onClick}>
      {children}
      <ArrowUpRight size={15} aria-hidden />
    </button>
  );
}
export function Segments<T extends string>({
  items,
  value,
  onChange,
  label,
}: {
  items: readonly T[];
  value: T;
  onChange: (s: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="p-tabs">
      {items.map((t) => (
        <button key={t} aria-pressed={t === value} onClick={() => onChange(t)}>
          {t}
        </button>
      ))}
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="p-empty">{children}</div>;
}
export function Dialog({
  title,
  children,
  close,
  side = false,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  side?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    id = useId();
  useEffect(() => {
    const el = ref.current!,
      prev = document.activeElement as HTMLElement | null;
    el.showModal();
    return () => {
      el.close();
      prev?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={"p-dialog" + (side ? " side" : "")}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const b = ref.current.getBoundingClientRect();
          if (
            e.clientX < b.left ||
            e.clientX > b.right ||
            e.clientY < b.top ||
            e.clientY > b.bottom
          )
            close();
        }
      }}
    >
      <header>
        <h2 id={id}>{title}</h2>
        <button
          className="p-icon"
          aria-label={"Close " + title}
          onClick={close}
        >
          <X size={19} />
        </button>
      </header>
      <div className="p-dialog-content">{children}</div>
    </dialog>
  );
}
export type Field = {
  name: string;
  label: string;
  type?: string;
  options?: readonly string[];
  value?: string | number;
  required?: boolean;
  min?: number | string;
  max?: number | string;
  step?: number;
  list?: readonly string[];
  accept?: string;
};
export type Values = Record<string, string>;
export function Form({
  fields,
  submit,
  label = "Save",
  children,
}: {
  fields: Field[];
  submit: (values: Values, data: FormData) => Promise<void> | void;
  label?: string;
  children?: ReactNode;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    prefix = useId();
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget),
      values = Object.fromEntries(
        [...data].filter((x) => typeof x[1] === "string"),
      ) as Values;
    setBusy(true);
    setError("");
    try {
      await submit(values, data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="p-form" onSubmit={save}>
      {fields.map((f) => (
        <label key={f.name} className="p-field">
          {f.label}
          {f.options ? (
            <select
              aria-label={f.label}
              name={f.name}
              defaultValue={f.value}
              required={f.required}
            >
              {f.options.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          ) : f.type === "textarea" ? (
            <textarea
              name={f.name}
              defaultValue={f.value}
              required={f.required}
              rows={3}
            />
          ) : (
            <>
              <input
                name={f.name}
                type={f.type || "text"}
                defaultValue={f.value}
                required={f.required}
                min={f.min}
                max={f.max}
                step={f.step}
                accept={f.accept}
                list={f.list ? prefix + f.name : undefined}
              />
              {f.list && (
                <datalist id={prefix + f.name}>
                  {f.list.map((x) => (
                    <option key={x} value={x} />
                  ))}
                </datalist>
              )}
            </>
          )}
        </label>
      ))}
      {children}
      {error && (
        <p role="alert" className="p-error">
          {error}
        </p>
      )}
      <div>
        <Btn primary type="submit" disabled={busy}>
          {busy ? "Saving…" : label}
        </Btn>
      </div>
    </form>
  );
}
export function Toggle({
  label,
  on,
  change,
}: {
  label: string;
  on: boolean;
  change: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className="p-switch"
      onClick={change}
    >
      <span>{label}</span>
      <i aria-hidden>{on && <Check size={11} />}</i>
    </button>
  );
}
export function Spark({
  values,
  unit = "",
  labels = [],
  large = false,
  label = "Trend",
}: {
  values: number[];
  unit?: string;
  labels?: string[];
  large?: boolean;
  label?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  if (!values.length) return null;
  const low = Math.min(...values),
    high = Math.max(...values),
    width = 500,
    height = large ? 140 : 53,
    pad = 7;
  const xy = values.map((v, i) => [
    pad + ((width - pad * 2) * i) / Math.max(1, values.length - 1),
    height -
      pad -
      (height - pad * 2) * (high === low ? 0.5 : (v - low) / (high - low)),
  ]);
  const last = xy[xy.length - 1],
    point = hover === null ? null : xy[hover],
    path = xy.map((a) => a.join(",")).join(" ");
  return (
    <figure className={"p-spark" + (large ? " large" : "")}>
      <svg
        role="img"
        tabIndex={0}
        aria-label={
          label +
          ", " +
          values.length +
          " observations. Use arrow keys to inspect."
        }
        viewBox={"0 0 " + width + " " + height}
        preserveAspectRatio="none"
        onFocus={() => setHover(values.length - 1)}
        onBlur={() => setHover(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            setHover((n) =>
              Math.max(
                0,
                Math.min(
                  values.length - 1,
                  (n ?? 0) + (e.key === "ArrowLeft" ? -1 : 1),
                ),
              ),
            );
          }
        }}
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          setHover(
            Math.max(
              0,
              Math.min(
                values.length - 1,
                Math.round(
                  ((e.clientX - b.left) / b.width) * (values.length - 1),
                ),
              ),
            ),
          );
        }}
        onPointerLeave={() => setHover(null)}
      >
        <line
          x1="0"
          x2={width}
          y1={height - 1}
          y2={height - 1}
          stroke="currentColor"
          opacity=".13"
        />
        <polygon
          points={
            pad + "," + height + " " + path + " " + last[0] + "," + height
          }
          fill="currentColor"
          opacity=".07"
        />
        <polyline
          points={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        <circle cx={last[0]} cy={last[1]} r="3" fill="currentColor" />
        {point && (
          <circle cx={point[0]} cy={point[1]} r="5" fill="currentColor" />
        )}
      </svg>
      {hover !== null && values[hover] !== undefined && (
        <output>
          {labels[hover]} · {values[hover]} {unit}
        </output>
      )}
    </figure>
  );
}
export function Voice({ append }: { append: (s: string) => void }) {
  type Recognition = {
    lang: string;
    start: () => void;
    stop: () => void;
    onresult:
      | ((e: {
          results: { [key: number]: { [key: number]: { transcript: string } } };
        }) => void)
      | null;
    onend: (() => void) | null;
    onerror: (() => void) | null;
  };
  const platform = window as unknown as {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  };
  const engine = platform.SpeechRecognition ?? platform.webkitSpeechRecognition,
    ref = useRef<Recognition | null>(null),
    [active, setActive] = useState(false),
    [error, setError] = useState("");
  useEffect(
    () => () => {
      if (ref.current) {
        ref.current.onresult = null;
        ref.current.onend = null;
        ref.current.stop();
      }
    },
    [],
  );
  if (!engine)
    return (
      <small>Type your entry. Dictation is unavailable in this browser.</small>
    );
  function toggle() {
    if (active) {
      ref.current?.stop();
      return;
    }
    try {
      const r = new engine!();
      ref.current = r;
      r.lang = navigator.language;
      r.onresult = (e) => append(e.results[0][0].transcript);
      r.onend = () => setActive(false);
      r.onerror = () => {
        setError("Dictation stopped. You can type instead.");
        setActive(false);
      };
      r.start();
      setError("");
      setActive(true);
    } catch {
      setError("Microphone unavailable. You can type instead.");
    }
  }
  return (
    <div>
      <Btn onClick={toggle}>
        {active ? <MicOff size={15} /> : <Mic size={15} />}{" "}
        {active ? "Stop dictation" : "Dictate"}
      </Btn>
      {error && <small role="status">{error}</small>}
    </div>
  );
}
export function Photo({ blob, alt }: { blob: Blob; alt: string }) {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(blob);
    if (image.current) image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return <img className="p-thumb" ref={image} alt={alt} />;
}
