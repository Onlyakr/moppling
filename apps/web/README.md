# Nib's website

One page and a privacy page, in [Astro](https://astro.build). Everything is made at build time. Scripts run only the films, the jump and the characters.

```sh
pnpm install
pnpm dev       # http://localhost:4321
pnpm build     # checks the types and writes dist/
```

It is not published anywhere yet. Before it is, set `site` in `astro.config.mjs`, and add what the host keeps to the privacy page.

## Films

`public/clips` holds films of the real app with invented data. The text in them is never drawn by hand.

1. Build the app and the recorder: `apps/mac/scripts/bundle.sh`, then `swiftc -O apps/mac/scripts/record.swift -o build/record`.
2. Start the app with test data: `NIB_DATA=/private/tmp/film build/Nib.app/Contents/MacOS/nib`. Keep that path short, because macOS limits the length of a socket's path.
3. Film it: `build/record PID 760 560 D9D9D6 out.mov`, and interrupt it to finish. It sees Nib's window only. The film at the top of the page uses `FFFFFF`, the color of the page.
4. Turn it into H.264 with `ffmpeg`, and cut out only waiting. Say on the page that it was cut.

Still pictures are `screencapture -o -l WINDOW_ID` of the same app. The one with music comes from `build/preview OUT.png music`, with an invented song, because Spotify would show a real one.

## Libraries

[Motion](https://motion.dev) for the jump and the springs, and [Phosphor](https://phosphoricons.com) for icons. The font is Hanken Grotesk, served from here, under the license in `src/assets`.
