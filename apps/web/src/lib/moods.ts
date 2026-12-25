import { PRESETS, type Mood } from "./monster";

/** What each face means, and who wears it on the page. */
export const MOODS: readonly { mood: Mood; name: string; says: string; look: (typeof PRESETS)[number] }[] = [
  { mood: "idle", name: "Free", says: "Nothing to do. It watches your pointer.", look: PRESETS[0] },
  { mood: "focus", name: "Focusing", says: "Eyes down, holding still. You should too.", look: PRESETS[1]! },
  { mood: "think", name: "Thinking", says: "Claude is working it out.", look: PRESETS[3]! },
  { mood: "work", name: "Working", says: "Reading, writing, running things you allowed.", look: PRESETS[2]! },
  { mood: "ask", name: "Needs you", says: "It wants a yes or a no.", look: PRESETS[4]! },
  { mood: "done", name: "Done", says: "It did the thing. Go and look.", look: PRESETS[0] },
  { mood: "oops", name: "Oops", says: "That did not work. It tells you why.", look: PRESETS[5]! },
  { mood: "sleep", name: "Asleep", says: "Five quiet minutes, and it dozed off.", look: PRESETS[1]! },
];
