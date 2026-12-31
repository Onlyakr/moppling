# Moppling: Design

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

## Layout

- **Icons for actions, words for meaning.** An action everyone knows is an SF Symbol. Its name appears when the pointer rests on it, and a screen reader always has it. Allow and Deny stay words, because a mistaken icon would cost something there. So do the levels of trust, and any level but the first is marked while it lasts.
- **One thing leads on each page:** the time, the reply, the question, or Moppling in the maker. It is the largest or the whitest. Everything around it is quieter.
- **Groups are cards** of `#161616` with 16 point corners. The next request is one card: its words, files, folder, voice and send button.
- **Space comes in steps of four.** Pages have 20 points at the sides and 12 between groups. Things in a group sit 4 to 8 apart.
- **One question at a time.** The maker asks who, then shape, eyes, colour and extra. The tabs jump between parts, and the white button leads on from the same place each time.
- **Place says who speaks.** The owner's words are a bubble on the right, at most three quarters wide. Moppling's reply is plain text on the left, across the page. What Moppling did on the way is one quiet line with an icon.
- **What can be done with a reply stands under it**, and only once the turn is over: copy, and try again for the newest.
- **The field grows with its words** to five rows, then scrolls. Return sends, and Shift Return starts a line.
- **Send and Stop share a place.** It is Stop while Moppling works and the field is empty, and Send once there are words.

## Website

- **The page is the Mac, and its notch is the way around.** The bar at the top goes into the notch on the way down. Then the notch says where you are, shows who belongs there, and opens to every part. Over a picture of the app it becomes the notch of that app.
- **One feature, one screen, one color, one character.** The ground is the ink of another character, so the one on it stands out. The first screen is white, and the faces and the end are black.
- **All six take part.** They sit on the first headline, and one lives in the notch. Press another and they change places. All come up at the end when one is poked.
- **Nothing plays by itself on the first screen,** apart from the one who moves in.
- **As few words as the picture needs.** A heading, and at most one line. No labels, no dates.
- **The app is shown only as it is:** films and pictures of the real one, never a drawing of it.

## Motion

- **Everything moves on springs that can be turned around** at any moment, from where they are.
- **Opening takes 0.32 seconds and closing 0.24**, without overshoot. From the keyboard both take 0.1, because that happens all day.
- **The page and the island are one thing.** The page grows out of the notch and goes back into it on the same spring, and is never outside the black.
- **Another page fades in over 0.18 seconds and rises 6 points.** When it is taller, the edge uncovers it on its way down.
- **A press shows at once** and settles in 0.14 seconds.
- **A change of mood takes 0.22 seconds.** The body moves on from its present pose, so it never jumps.
- **Reduce Motion** stops the springs and the character. What is left is a short fade.
