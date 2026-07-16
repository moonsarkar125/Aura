export type CustomCharacter = {
  id: string
  name: string
  directive: string
  greeting: string
  useCase: "diary" | "alarm" | "reminder" | "notes" | string
  vibe: string
  accent: string
  isPublic: boolean
  syncCount: number
  createdAt: number
}

export type ChatMessage = {
  id: string
  sender: "user" | "companion"
  text: string
  timestamp: number
}

export type DiaryEntry = {
  id: string
  characterId: string
  date: number
  title: string
  content: string
  mood?: string
}

export type Alarm = {
  id: string
  characterId: string
  time: string
  label: string
  active: boolean
  days: string[]
}

export type Reminder = {
  id: string
  characterId: string
  text: string
  time: string
  completed: boolean
}

export type Note = {
  id: string
  characterId: string
  title: string
  content: string
  updatedAt: number
}

export type FilterId =
  | "all"
  | "routine"
  | "manga"
  | "anime"
  | "social"


export const filters: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "routine", label: "Routine" },
  { id: "manga", label: "Manga Shelf" },
  { id: "anime", label: "Anime Stream" },
  { id: "social", label: "Special Interests" },
]

export type CompanionCard = {
  kind: "companion"
  id: string
  name: string
  role: string
  description: string
  image: string
  tags: { icon: "clock" | "book" | "sparkles" | "heart"; label: string }[]
  categories: FilterId[]
  /** taller card height tier for the masonry feel */
  span: "short" | "tall"
}

export type TrackerCard = {
  kind: "tracker"
  id: string
  title: string
  cover?: string
  unit: string
  current: number
  total: number
  xpPerLog: number
  checklist: { label: string; done: boolean }[]
  metaTags?: string[]
  categories: FilterId[]
}

export type NodeCard = {
  kind: "node"
  id: string
  name: string
  image: string
  quote: string
  categories: FilterId[]
}

export type AuraCard = CompanionCard | TrackerCard | NodeCard

export const userProfile = {
  rank: "Otaku · Level 14",
  xp: 1500,
  xpToNext: 2400,
}

export const cards: AuraCard[] = [
  {
    kind: "companion",
    id: "aurora",
    name: "Aurora",
    role: "Calm & Supportive Companion",
    description: "Provides calm focus, grounding breathing exercises, and emotional support.",
    image: "",
    tags: [
      { icon: "heart", label: "Calm" },
      { icon: "sparkles", label: "Support" },
    ],
    categories: ["all", "routine"],
    span: "short",
  },
  {
    kind: "companion",
    id: "nova",
    name: "Nova",
    role: "Energetic & Motivational",
    description: "Hypes you up, motivates you to crush your tasks, and celebrates victories.",
    image: "/companions/nova.png",
    tags: [
      { icon: "sparkles", label: "Energy" },
      { icon: "clock", label: "Habits" },
    ],
    categories: ["all", "routine"],
    span: "short",
  },
  {
    kind: "companion",
    id: "luna",
    name: "Luna",
    role: "Friendly & Cute Companion",
    description: "A super cute helper who sends positive vibes, logs reflections, and chats.",
    image: "",
    tags: [
      { icon: "heart", label: "Cute" },
      { icon: "book", label: "Diary" },
    ],
    categories: ["all", "social"],
    span: "tall",
  },
  {
    kind: "companion",
    id: "aether",
    name: "Aether",
    role: "Intelligent & Analytical",
    description: "Specializes in code blocks, structured breakdowns, schedules, and calculations.",
    image: "",
    tags: [
      { icon: "book", label: "Analysis" },
      { icon: "clock", label: "Focus" },
    ],
    categories: ["all", "routine"],
    span: "tall",
  },
  {
    kind: "companion",
    id: "eclipse",
    name: "Eclipse",
    role: "Mysterious & Strategic",
    description: "A quiet strategist focused on task execution, trackers, and secrets.",
    image: "",
    tags: [
      { icon: "sparkles", label: "Strategy" },
      { icon: "book", label: "Tactics" },
    ],
    categories: ["all", "social"],
    span: "short",
  },
  {
    kind: "companion",
    id: "elara",
    name: "Elara",
    role: "Lore Master",
    description: "Tracks your mecha-genre hyperfixation and surfaces new matches.",
    image: "/companions/elara.png",
    tags: [
      { icon: "book", label: "Lore" },
      { icon: "sparkles", label: "Matches" },
    ],
    categories: ["all", "manga", "social"],
    span: "tall",
  },
  {
    kind: "node",
    id: "elara-node",
    name: "Elara",
    image: "/companions/elara.png",
    quote: "I found 3 new data matches for your mecha-genre hyperfixation today.",
    categories: ["all", "social"],
  },
  {
    kind: "tracker",
    id: "mecha-shelf",
    title: "Manga Collector Shelf",
    cover: "/manga/mecha-cover.png",
    unit: "Volumes collected",
    current: 42,
    total: 150,
    xpPerLog: 15,
    checklist: [
      { label: "Log Vol. 41 — arrived", done: true },
      { label: "Log Vol. 42 — arrived", done: true },
      { label: "Pre-order Vol. 43", done: false },
    ],
    metaTags: ["Mecha", "Slow-burn"],
    categories: ["all", "manga"],
  },
  {
    kind: "companion",
    id: "kai",
    name: "Kai",
    role: "Somatic Assistant",
    description: "Gentle alarms and grounding check-ins paced to your energy.",
    image: "/companions/kai.png",
    tags: [
      { icon: "clock", label: "Alarms" },
      { icon: "heart", label: "Grounding" },
    ],
    categories: ["all", "routine"],
    span: "short",
  },
  {
    kind: "tracker",
    id: "anime-watch",
    title: "Anime Watchlist Tracker",
    unit: "Episodes watched",
    current: 8,
    total: 24,
    xpPerLog: 10,
    checklist: [
      { label: "Ep. 07 — watched", done: true },
      { label: "Ep. 08 — watched", done: true },
      { label: "Ep. 09 — up next", done: false },
      { label: "Ep. 10", done: false },
    ],
    metaTags: ["Low-Stimulation Voice", "No Flash Triggers"],
    categories: ["all", "anime"],
  },
  {
    kind: "companion",
    id: "orion",
    name: "Orion",
    role: "Info-Dump Archivist",
    description: "Holds the full library of every special interest you've shared.",
    image: "/companions/orion.png",
    tags: [
      { icon: "book", label: "Archive" },
      { icon: "clock", label: "Recall" },
    ],
    categories: ["all", "manga", "social"],
    span: "tall",
  },
]
