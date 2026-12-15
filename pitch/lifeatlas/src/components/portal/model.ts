export const hubs = {
  today: "Today",
  journey: "Journey & Records",
  training: "Training & Habits",
  passport: "Health Passport",
  "care-team": "Care Team",
} as const;
export type Hub = keyof typeof hubs;
export type Mode = "sample" | "fresh";
export const categories = [
  "Food",
  "Medicine",
  "Supplements",
  "Workout",
  "Note / Symptom",
] as const;
export const eventTypes = [
  "Health",
  "Labs & DNA",
  "Training",
  "Residence & Travel",
] as const;
export const providers = [
  "WHOOP",
  "Oura",
  "Ultrahuman",
  "Strava",
  "Google Health",
] as const;
export const providerMetrics = [
  "HRV · strain · sleep",
  "Sleep stages · HRV · resting HR",
  "Recovery · movement · CGM",
  "Activities · distance · elevation",
  "Steps · activity · sleep",
];
export const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const sports = [
  "Running",
  "Triathlon",
  "Cycling",
  "Strength/Hyrox",
  "Tennis",
  "Football",
  "Golf",
  "Cricket",
];
export const markerInfo: Record<
  string,
  { unit: string; range: string; match: RegExp }
> = {
  ApoB: {
    unit: "mg/dL",
    range: "60–100 mg/dL",
    match: /\b(?:apob|apo[- ]?b|apolipoprotein b)\b/i,
  },
  "Vitamin D": {
    unit: "ng/mL",
    range: "30–50 ng/mL",
    match: /\b(?:vitamin d(?:3)?|25[- ]?oh[- ]?d)\b/i,
  },
  HbA1c: { unit: "%", range: "4.0–5.6%", match: /\b(?:hba1c|a1c)\b/i },
  "hs-CRP": {
    unit: "mg/L",
    range: "0–3 mg/L",
    match: /\b(?:hs[- ]?crp|high.sensitivity c.reactive protein)\b/i,
  },
};
export const uid = () => crypto.randomUUID();
export function day(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function offset(n: number, from = day()) {
  const d = new Date(from + "T12:00:00");
  d.setDate(d.getDate() + n);
  return day(d);
}
export function pretty(date: string, extra: Intl.DateTimeFormatOptions = {}) {
  return new Date(
    date.length === 10 ? date + "T12:00:00" : date,
  ).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...extra });
}
export type EventItem = {
  id: string;
  title: string;
  date: string;
  end?: string;
  category: string;
  place: string;
  mood: number;
  note: string;
  shared: boolean;
  file?: string;
};
export type RecordFile = {
  id: string;
  name: string;
  date: string;
  kind: string;
  blob: Blob;
  archived?: number;
};
export type Marker = {
  file: string;
  name: string;
  value: number;
  date: string;
  unit: string;
};
export type Routine = {
  id: string;
  title: string;
  category: string;
  time: string;
  days: number[];
  done: string[];
};
export type Log = {
  id: string;
  title: string;
  category: string;
  at: string;
  place: string;
  dose: string;
  photo?: Blob;
  routine?: string;
};
export type Goal = { id: string; title: string; date: string; sport: string };
export type Session = {
  id: string;
  title: string;
  date: string;
  status: string;
  minutes: number;
  goal: string;
};
export type Medication = {
  id: string;
  name: string;
  dose: string;
  frequency: number;
  schedule: string;
  photo?: Blob;
  routine?: string;
};
export type Assessment = { date: string; values: number[] };
export type Message = { id: string; text: string; at: string };
export type Contact = {
  id: string;
  status: "connected" | "invited" | "incoming";
  grants: boolean[];
  messages: Message[];
};
export type Vital = {
  date: string;
  hrv: number;
  sleep: number;
  load: number;
  rhr: number;
  steps: number;
  consistency: number;
};
export type Chat = { by: "You" | "EON"; text: string; action?: string };
export type Profile = {
  identity: Record<string, string>;
  files: RecordFile[];
  events: EventItem[];
  markers: Marker[];
  routines: Routine[];
  logs: Log[];
  goals: Goal[];
  sessions: Session[];
  meds: Medication[];
  assessments: Assessment[];
  team: Contact[];
  vitals: Vital[];
  devices: Record<string, string>;
  places: Record<string, string>;
  notifications: Record<string, boolean>;
  outreach: boolean;
  checklistHidden: boolean;
  baseline: boolean;
  theme: string;
  role: string;
  chat: Chat[];
  invites: string[];
};
export const directory = [
  {
    id: "mehta",
    name: "Dr. Mira Mehta",
    role: "Longevity Doctor",
    credentials: "MBBS, MD · Preventive medicine",
    about:
      "Works with members on preventive screening and long-term cardiometabolic health.",
    focus: "Prevention, longevity",
    city: "New Delhi",
  },
  {
    id: "park",
    name: "Daniel Park",
    role: "Performance Coach",
    credentials: "MSc · Exercise physiology",
    about:
      "Builds sustainable endurance plans around recovery, travel and training availability.",
    focus: "Running, recovery",
    city: "London",
  },
  {
    id: "iyer",
    name: "Dr. Neel Iyer",
    role: "Cardiologist",
    credentials: "MD, DM · Cardiology",
    about:
      "Reviews lipid trends and cardiovascular risk in the context of family and training history.",
    focus: "Lipids, heart health",
    city: "Mumbai",
  },
  {
    id: "lee",
    name: "Lina Lee",
    role: "Nutritionist",
    credentials: "RD · Sports nutrition",
    about:
      "Helps active people build consistent meals around sport and daily life.",
    focus: "Nutrition, routines",
    city: "Singapore",
  },
  {
    id: "shah",
    name: "Asha Shah",
    role: "Therapist",
    credentials: "MSc · Counselling psychology",
    about:
      "Supports wellbeing, relationships and sustainable change through guided reflection.",
    focus: "Sleep, stress",
    city: "Bengaluru",
  },
];
export const locations: Record<string, [number, number]> = {
  Noida: [28.54, 77.39],
  Delhi: [28.61, 77.21],
  London: [51.51, -0.13],
  Singapore: [1.35, 103.82],
  Mumbai: [19.08, 72.88],
  Bengaluru: [12.97, 77.6],
  Berlin: [52.52, 13.4],
  Boston: [42.36, -71.06],
  Tokyo: [35.68, 139.69],
  Sydney: [-33.87, 151.21],
  Pune: [18.52, 73.86],
};
export function coordinate(place: string): [number, number] | undefined {
  const found = Object.keys(locations).find((k) =>
    place.toLowerCase().includes(k.toLowerCase()),
  );
  if (found) return locations[found];
  const pair = place
    .trim()
    .match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (pair && Math.abs(+pair[1]) <= 90 && Math.abs(+pair[2]) <= 180)
    return [+pair[1], +pair[2]];
}
export function seed(mode: Mode): Profile {
  const p: Profile = {
    identity: {
      name: mode === "sample" ? "Alex Morgan" : "",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
    events: [],
    files: [],
    markers: [],
    routines: [],
    logs: [],
    goals: [],
    sessions: [],
    meds: [],
    assessments: [],
    team: [],
    vitals: [],
    devices: {},
    places: { Home: "", Work: "", Gym: "" },
    notifications: {
      "Daily briefing email": false,
      "Recovery alerts": false,
      "Hydration reminders": false,
      "Training load alerts": false,
    },
    outreach: false,
    checklistHidden: false,
    baseline: false,
    theme: "Daylight",
    role: "Personal member",
    chat: [],
    invites: [],
  };
  if (mode === "fresh") return p;
  const today = day();
  Object.assign(p.identity, {
    dob: "1992-03-18",
    sex: "Female",
    height: "168",
    weight: "64",
    blood: "O+",
    allergies: "Penicillin",
    conditions: "Seasonal asthma",
    contact: "Sam Morgan · +1 202-555-0146",
    birthplace: "Delhi",
    nationality: "Indian",
    smoking: "Never",
    alcohol: "Occasional",
  });
  p.places = { Home: "Noida", Work: "Delhi", Gym: "Noida" };
  p.baseline = true;
  p.vitals = Array.from({ length: 90 }, (_, i) => ({
    date: offset(i - 89),
    hrv: Math.round(53 + i * 0.14 + 4 * Math.sin(i * 0.68)),
    sleep: +(7.05 + i * 0.005 + 0.45 * Math.sin(i * 0.38)).toFixed(1),
    load: Math.round(39 + 12 * Math.sin(i * 0.57) + i * 0.15),
    rhr: Math.round(61 - i * 0.06 + 2 * Math.cos(i * 0.49)),
    steps: Math.round(7600 + i * 17 + 1500 * Math.sin(i * 0.76)),
    consistency: Math.round(75 + i * 0.14 + 5 * Math.sin(i * 0.38)),
  }));
  p.devices = {
    Oura: new Date().toISOString(),
    Strava: new Date().toISOString(),
  };
  const history = [
    ["Moved to Noida", "2022-03-10", "Residence & Travel", "Noida"],
    ["First timed 10K", "2023-04-16", "Training", "London"],
    ["Annual check-up", "2024-06-20", "Health", "Delhi"],
    ["Work assignment", "2025-07-05", "Residence & Travel", "Singapore"],
    ["Cycling base camp", "2026-02-16", "Training", "Pune"],
    ["Returned to training", "2026-08-13", "Training", "Berlin"],
  ];
  history.forEach(([title, date, category, place]) =>
    p.events.push({
      id: uid(),
      title,
      date,
      category,
      place,
      mood: 4,
      note: "",
      shared: false,
    }),
  );
  [
    [-72, 108, 25, 5.5, 1.6],
    [-9, 91, 34, 5.3, 1.1],
  ].forEach(([delta, ...values], i) => {
    const date = offset(delta),
      file = uid(),
      name = "Blood panel " + (i + 1) + ".csv";
    const rows = Object.keys(markerInfo).map((name, j) => ({
      file,
      name,
      date,
      value: values[j],
      unit: markerInfo[name].unit,
    }));
    p.markers.push(...rows);
    p.files.push({
      id: file,
      name,
      date,
      kind: "Lab",
      blob: new Blob(
        [
          "Marker,Value,Unit\n" +
            rows.map((r) => [r.name, r.value, r.unit].join(",")).join("\n"),
        ],
        { type: "text/csv" },
      ),
    });
    p.events.push({
      id: uid(),
      title: "Blood panel " + (i + 1),
      date,
      category: "Labs & DNA",
      place: "Delhi",
      mood: 3,
      note: "Four biomarkers recorded.",
      shared: false,
      file,
    });
  });
  const genetics = uid();
  p.files.push({
    id: genetics,
    name: "Genetic Rebalance summary.txt",
    date: offset(-42),
    kind: "Genetics",
    blob: new Blob(
      [
        "Fictional Genetic Rebalance summary\nSample trait: caffeine metabolism.",
      ],
      { type: "text/plain" },
    ),
  });
  p.events.push({
    id: uid(),
    title: "Genetic Rebalance summary",
    date: offset(-42),
    category: "Labs & DNA",
    place: "",
    mood: 3,
    note: "Sample trait · caffeine metabolism",
    shared: false,
    file: genetics,
  });
  const daily = [0, 1, 2, 3, 4, 5, 6];
  p.routines = [
    ["Morning vitamin D", "Supplements", "08:00"],
    ["Lunch break walk", "Workout", "13:00"],
    ["Evening wind-down", "Note / Symptom", "21:15"],
  ].map(([title, category, time], i) => ({
    id: uid(),
    title,
    category,
    time,
    days: daily,
    done: [-3, -2, -1, ...(i === 0 ? [0] : [])].map((n) => offset(n)),
  }));
  p.logs = p.routines.flatMap((r) =>
    r.done.map((date) => ({
      id: uid(),
      title: r.title,
      category: r.category,
      at: date + "T" + r.time,
      place: "Home",
      dose: "",
      routine: r.id,
    })),
  );
  p.meds = [
    {
      id: uid(),
      name: "Vitamin D3",
      dose: "1,000 IU",
      frequency: 1,
      schedule: "08:00",
      routine: p.routines[0].id,
    },
  ];
  const goal = {
    id: uid(),
    title: "Spring half marathon",
    date: offset(63),
    sport: "Running",
  };
  p.goals = [goal];
  p.sessions = Array.from({ length: 13 }, (_, i) => ({
    id: uid(),
    title: ["Easy run", "Aerobic intervals", "Long run"][i % 3],
    date: offset((i - 3) * 2),
    status: i < 3 ? "Completed" : "Planned",
    minutes: [30, 45, 65][i % 3],
    goal: goal.id,
  }));
  p.team = ["mehta", "park"].map((id, i) => ({
    id,
    status: "connected",
    grants: [true, !i, !i, !!i],
    messages: [],
  }));
  p.assessments = [
    { date: offset(-45), values: [3, 3, 4, 3] },
    { date: today, values: [4, 4, 4, 3] },
  ];
  return p;
}
export function toggleRoutine(p: Profile, id: string) {
  const r = p.routines.find((r) => r.id === id);
  if (!r) return;
  const date = day(),
    done = r.done.includes(date);
  r.done = done ? r.done.filter((x) => x !== date) : [...r.done, date];
  if (done)
    p.logs = p.logs.filter((l) => !(l.routine === id && l.at.startsWith(date)));
  else
    p.logs.unshift({
      id: uid(),
      title: r.title,
      category: r.category,
      at: date + "T" + r.time,
      place: "",
      dose: "",
      routine: id,
    });
}
export function prune(p: Profile) {
  const removed = new Set(
    p.files
      .filter((f) => f.archived && Date.now() - f.archived >= 30 * 86400000)
      .map((f) => f.id),
  );
  p.files = p.files.filter((f) => !removed.has(f.id));
  p.markers = p.markers.filter((m) => !removed.has(m.file));
  p.events = p.events.filter((e) => !e.file || !removed.has(e.file));
  return p;
}

export function localNow(minutes = 0) {
  const d = new Date(Date.now() - minutes * 60000);
  return (
    day(d) +
    "T" +
    String(d.getHours()).padStart(2, "0") +
    ":" +
    String(d.getMinutes()).padStart(2, "0")
  );
}

export function recordLog(p: Profile, log: Log, pin: boolean) {
  p.logs.unshift(log);
  if (pin)
    p.events.unshift({
      id: uid(),
      title: log.title,
      date: log.at.slice(0, 10),
      place: p.places[log.place] || log.place,
      category: log.category === "Workout" ? "Training" : "Health",
      mood: 3,
      note: [log.category, log.dose].filter(Boolean).join(" · "),
      shared: false,
    });
}

export const starters = [
  "Analyze my HRV recovery",
  "Prep questions for my doctor",
  "Adjust today's training load",
];
