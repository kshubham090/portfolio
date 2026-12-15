import { useEffect, useRef, useState, type ReactNode } from "react";
import { prune, seed, type Mode, type Profile } from "./model";
import { State, type Change } from "./profile";
let connection: Promise<IDBDatabase> | undefined;
function open() {
  if (!connection)
    connection = new Promise((resolve, reject) => {
      const request = indexedDB.open("lifeatlas-independent-pitch-v1", 1);
      request.onupgradeneeded = () =>
        request.result.createObjectStore("profiles");
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  return connection;
}
async function update(
  mode: Mode,
  change: Change,
  reset = false,
): Promise<Profile> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("profiles", "readwrite"),
      store = tx.objectStore("profiles"),
      read = store.get(mode);
    let next: Profile;
    read.onsuccess = () => {
      try {
        next = prune((reset ? undefined : read.result) ?? seed(mode));
        change(next);
        store.put(next, mode);
      } catch {
        tx.abort();
      }
    };
    tx.oncomplete = () => resolve(next);
    tx.onabort = () => reject(tx.error ?? new Error("Storage update failed"));
  });
}
export function ProfileProvider({ children }: { children: ReactNode }) {
  const [mode, choose] = useState<Mode>(() => {
    try {
      return sessionStorage.getItem("la-view") === "fresh" ? "fresh" : "sample";
    } catch {
      return "sample";
    }
  });
  const [loaded, setLoaded] = useState<{ mode: Mode; p: Profile } | null>(null),
    [message, notice] = useState("");
  const current = useRef(mode),
    bus = useRef<BroadcastChannel | null>(null),
    memory = useRef<Partial<Record<Mode, Profile>>>({}),
    [volatile, setVolatile] = useState(false);
  function display(m: Mode, p: Profile) {
    if (current.current === m) setLoaded({ mode: m, p });
  }
  useEffect(() => {
    let alive = true;
    async function read() {
      try {
        const p = await update(mode, () => {});
        if (alive) display(mode, p);
      } catch {
        if (alive) setVolatile(true);
        if (alive) display(mode, (memory.current[mode] ??= seed(mode)));
      }
    }
    void read();
    let channel: BroadcastChannel | undefined;
    if ("BroadcastChannel" in window) {
      channel = new BroadcastChannel("lifeatlas-pitch-refresh");
      bus.current = channel;
      channel.onmessage = (e) => {
        if (e.data === mode) void read();
      };
    }
    return () => {
      alive = false;
      channel?.close();
      bus.current = null;
    };
  }, [mode]);
  async function write(change: Change, reset = false) {
    if (volatile) {
      const p = structuredClone(
        reset ? seed(mode) : (memory.current[mode] ?? seed(mode)),
      );
      change(p);
      memory.current[mode] = p;
      display(mode, p);
      return;
    }
    try {
      const p = await update(mode, change, reset);
      display(mode, p);
      bus.current?.postMessage(mode);
    } catch {
      notice(
        "Could not save this change. Check available browser storage and try again.",
      );
      throw Error("Save failed");
    }
  }
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => notice(""), 4800);
      return () => clearTimeout(timer);
    }
  }, [message]);
  if (loaded?.mode !== mode)
    return (
      <div className="p-loading" role="status">
        Opening your workspace…
      </div>
    );
  return (
    <State.Provider
      value={{
        p: loaded.p,
        mode,
        setMode: (m) => {
          try {
            sessionStorage.setItem("la-view", m);
          } catch {
            /* The mode still applies for this visit. */
          }
          current.current = m;
          choose(m);
        },
        edit: write,
        reset: () => write(() => {}, true),
        notice,
      }}
    >
      {volatile && (
        <p role="status">
          Browser storage is unavailable. Changes last for this visit.
        </p>
      )}
      {children}
      {message && (
        <div className="p-toast" role="status">
          {message}
        </div>
      )}
    </State.Provider>
  );
}
