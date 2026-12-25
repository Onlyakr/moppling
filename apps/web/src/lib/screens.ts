import { CAST } from "./monster";

/** The parts of the first page that the notch leads to, and who sits in it there. */
export const SCREENS = [
  { id: "jobs", name: "Three jobs", look: CAST.MOSS },
  { id: "faces", name: "Faces", look: CAST.FIG },
  { id: "asks", name: "It asks", look: CAST.REX },
  { id: "music", name: "Music", look: CAST.OTTO },
  { id: "languages", name: "Languages", look: CAST.FIG },
  { id: "shortcut", name: "Shortcut", look: CAST.MOSS },
] as const;

export const all = () => [...document.querySelectorAll<HTMLElement>("main > section, footer.end")];

/** Where `screen` begins. Screens stick to the top, so their place on show does not tell. */
export const startOf = (screen: HTMLElement) => {
  const before = all();
  return before.slice(0, before.indexOf(screen)).reduce((y, s) => y + s.offsetHeight, 0);
};
