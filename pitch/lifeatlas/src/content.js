export const features = [
  {
    name: "Health Timeline",
    short: "Your entire health story at a glance",
    description:
      "A visual, interactive timeline of every health event—life milestones, lab results, travel, and daily habits. Playback mode lets you watch your health journey unfold over years.",
    items: [
      "Location-based entries",
      "Health history tracking",
      "Document-linked events",
      "Playback and focus modes",
    ],
    icon: "timeline",
    view: "timeline",
  },
  {
    name: "AI Assistant",
    short: "Answers grounded in your actual data",
    description:
      "Chat with an AI that reads your health forms, uploaded documents, wearable metrics, and timeline. Ask about patterns, prepare for conversations with practitioners, or understand your lab results—in plain language.",
    items: [
      "Multi-model AI support",
      "Document context aware",
      "Wearable data integration",
      "Docked or pop-out chat",
    ],
    icon: "assistant",
    view: "assistant",
  },
  {
    name: "DNA insights",
    short: "Turn raw DNA data into actionable insights",
    description:
      "Upload genetic reports and get synthesized health connections. See how your genetics relate to your wearable data, lifestyle, and personal history—with smart matchmaking to relevant support.",
    items: [
      "Genetic profile synthesis",
      "Health connection mapping",
      "Timeline cross-references",
      "Vendor matchmaking",
    ],
    icon: "dna",
    view: "genetics",
  },
  {
    name: "Device Integrations",
    short: "Every signal, one dashboard",
    description:
      "Connect Whoop, Oura Ring, Ultrahuman, Strava, and Google Health. Recovery scores, sleep stages, activity feeds, and heart rate variability—all correlated with your health records and daily routines.",
    items: [
      "Whoop recovery and strain",
      "Oura sleep and readiness",
      "Ultrahuman recovery and sleep",
      "Strava activity feed",
      "Google Health sync",
    ],
    icon: "watch",
    view: "devices",
  },
  {
    name: "Health Assessment",
    short: "Your complete health profile, structured",
    description:
      "Comprehensive health forms capture personal details, medications, health history, and conditions. Everything feeds directly into your AI assistant and timeline—no re-entering data ever again.",
    items: [
      "Personal health details",
      "Medication tracking",
      "Health history",
      "Onboarding-guided setup",
    ],
    icon: "clipboard",
    view: "assessment",
  },
  {
    name: "Document Vault",
    short: "Never lose a lab result again",
    description:
      "Upload blood panels, imaging reports, genetic files, and personal notes. AI extracts key values, tracks them over time, and makes them searchable and conversational.",
    items: [
      "PDF and image upload",
      "AI extraction",
      "Trend analysis",
      "Voice and photo capture",
    ],
    icon: "folder",
    view: "documents",
  },
  {
    name: "Event Log and Routines",
    short: "Build habits that stick",
    description:
      "Log daily health events, set routines with scheduled reminders, and track completions. Overdue notifications keep you accountable—connected directly to your health timeline.",
    items: [
      "Daily event logging",
      "Scheduled routines",
      "Overdue alerts",
      "Timeline auto-sync",
    ],
    icon: "check",
    view: "routines",
  },
  {
    name: "Life Balance and Gamification",
    short: "Stay motivated on the journey",
    description:
      "Visualize balance across health dimensions and earn achievements as you build your health passport. Progress tracking that makes long-term wellness feel rewarding, not overwhelming.",
    items: [
      "Life balance wheel",
      "Achievement system",
      "Health passport progress",
      "Map-based gamification",
    ],
    icon: "balance",
    view: "balance",
  },
];
export const devices = [
  {
    name: "WHOOP",
    brand: "WHOOP",
    description:
      "Recovery, strain, sleep, and HRV streamed directly into your LifeAtlas profile.",
    metrics: "Recovery · Strain · HRV",
    connected: true,
  },
  {
    name: "Oura Ring",
    brand: "oura",
    description:
      "Sleep stages, readiness scores, and activity data connected to your full health story.",
    metrics: "Sleep · Readiness · Activity",
    connected: true,
  },
  {
    name: "Ultrahuman",
    brand: "ULTRAHUMAN",
    description:
      "Recovery, sleep, movement, and metabolic signals from Ultrahuman Ring synced into your health story.",
    metrics: "Recovery · Sleep · Movement",
    connected: false,
  },
  {
    name: "Strava",
    brand: "STRAVA",
    description:
      "Training load, activities, and performance trends linked to recovery metrics.",
    metrics: "Training · Activities · Performance",
    connected: true,
  },
  {
    name: "Google Health Connect",
    brand: "Health Connect",
    description:
      "Steps, heart rate, and activity data from your Android ecosystem.",
    metrics: "Steps · Heart rate · Activity",
    connected: false,
  },
];
export const faq = [
  [
    "What is LifeAtlas?",
    "LifeAtlas is your personal longevity platform. It helps you organize health data from wearables, labs, genetics, and daily life—then surfaces patterns over time and matchmaking to the right support. It is not a replacement for professional advice.",
  ],
  [
    "Who owns my health data?",
    "You do, completely. Your data is encrypted and stored securely. We never sell your information. You choose what to share and with whom—whether that is a practitioner, a family member, or no one at all.",
  ],
  [
    "Which devices and services can I connect?",
    "LifeAtlas integrates with WHOOP, Oura Ring, Ultrahuman, Strava, and Google Health out of the box. You can also upload genetic reports, blood panels, imaging results, and personal notes directly.",
  ],
  [
    "How is the AI assistant different from ChatGPT?",
    "Our assistant has full context of your actual health data—your forms, uploaded documents, wearable metrics, DNA insights, and timeline. Every response is personalized to your story, not generic advice.",
  ],
  [
    "Is my data secure?",
    "Security is foundational, not an afterthought. All health data is encrypted in transit and at rest. We follow strict privacy practices and you maintain full control over your information at all times.",
  ],
  [
    "What does early access include?",
    "Founding members get free access during the beta period, lifetime founding member pricing when we launch, priority feature requests, and direct access to our product team. Spots are limited.",
  ],
];
export const initialEvents = [
  {
    id: "e1",
    title: "Morning run",
    date: "2026-12-07",
    category: "Activity",
    note: "5.2 km · 32 min · Strava",
  },
  {
    id: "e2",
    title: "Annual blood panel",
    date: "2026-12-04",
    category: "Labs",
    note: "12 biomarkers extracted · Document linked",
  },
  {
    id: "e3",
    title: "Genetic report uploaded",
    date: "2026-11-28",
    category: "Genetics",
    note: "Genetic profile added to your health story",
  },
  {
    id: "e4",
    title: "Started Oura tracking",
    date: "2026-11-15",
    category: "Lifestyle",
    note: "Sleep and readiness connected",
  },
  {
    id: "e5",
    title: "Routine health screening",
    date: "2026-10-12",
    category: "Health",
    note: "Annual assessment completed",
  },
  {
    id: "e6",
    title: "Started Whoop tracking",
    date: "2025-07-01",
    category: "Lifestyle",
    note: "Recovery and strain connected",
  },
  {
    id: "e7",
    title: "Knee surgery",
    date: "2024-02-18",
    category: "Health",
    note: "Health history · Document linked",
  },
];
export const initialRoutines = [
  {
    id: "water",
    name: "Morning hydration",
    time: "7:00 AM",
    detail: "Start your day with a glass of water",
    done: true,
  },
  {
    id: "supplements",
    name: "Morning supplements",
    time: "8:00 AM",
    detail: "Your daily routine",
    done: true,
  },
  {
    id: "walk",
    name: "Evening walk",
    time: "6:30 PM",
    detail: "30 minutes of movement",
    done: false,
  },
  {
    id: "meditation",
    name: "Meditation",
    time: "8:00 PM",
    detail: "10 minutes to unwind",
    done: false,
  },
];
