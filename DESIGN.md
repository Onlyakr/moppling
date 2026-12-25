# Nib: Design

## Mood

Minimal and greyscale, so the character is the only colour on screen. The island is pure black and grows out of the notch.

The source of truth for shapes, eyes, colours and motion is [design/character-sheet.html](design/character-sheet.html).

## Character

- One silhouette, one flat colour, and eyes. Emotion comes from the eyes and body movement.
- Leave out glow, gradients, blush and mouths. The owner rejected a version that had them.
- **Nib** is the default: `Nub` shape, `Pill` eyes, Tomato `#ff5a36`, no extra.
- Presets: Nib, Moss, Otto, Fig, Rex, Bun. Every shape, eye, colour and extra can be combined.
- Keep the characters our own. OpenAI Dots, Grok Bot and Coucou's Mochi are inspiration only, and Mochi's artwork is all rights reserved.

## States

| State | Meaning | Body language |
|---|---|---|
| Idle | Nothing running | Eyes follow the pointer, blinks |
| Focus | Timer running | Eyes half closed, still |
| Thinking | Agent is reasoning | Tilts, looks up |
| Working | Agent is using tools | Eyes scan side to side |
| Needs you | Waiting for Allow or Deny | Stretches up, eyes grow |
| Done | Work finished | Hops, happy eyes |
| Oops | Something failed | Eyes squeezed shut, shakes |
| Sleeping | Resting | Flattens, eyes closed |

With Reduce Motion on, each state must still be readable from its still pose.
