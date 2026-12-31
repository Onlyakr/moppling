# Moppling's website

One page, with pages for the download and for privacy, in [Astro](https://astro.build). Everything is made at build time. Scripts run only the films, the jump and the characters.

```sh
pnpm install
pnpm dev       # http://localhost:4321
pnpm build     # checks the types and writes dist/
pnpm test      # opens dist/ in Chrome: accessibility, speed, sizes, keyboard, films
pnpm audit     # known faults in packages
```

It is at [moppling.akrawin.com](https://moppling.akrawin.com), on Vercel. To publish a change, run `pnpm dlx vercel@69.12.0 deploy --prod --project moppling` here. The download is named in `src/lib/release.ts`.

## Films

`public/clips` holds films of the real app with invented data. The text in them is never drawn by hand.

1. Build the app and the recorder: `apps/mac/scripts/bundle.sh`, then `swiftc -O apps/mac/scripts/record.swift -o build/record`.
2. Start the app with test data: `NIB_DATA=/private/tmp/film build/Moppling.app/Contents/MacOS/nib`. Keep that path short, because macOS limits the length of a socket's path. `state.json` in there chooses the character.
3. Film it: `build/record PID 900 580 out.mov`, and interrupt it to finish. It sees Moppling's window only, and is clear around it. 
4. Put it on its ground with `ffmpeg`: the wallpaper for the MacBook, which is made of the characters' shapes. Convert in RGB, or the colors shift. Cut out only waiting, and say on the page that it was cut.

Still pictures are `screencapture -o -l WINDOW_ID` of the same app. The one with music comes from `build/preview OUT.png music`, with an invented song, because Spotify would show a real one.

## Libraries

[Motion](https://motion.dev) for the jump and the springs, and [Phosphor](https://phosphoricons.com) for icons. The font is Hanken Grotesk, served from here, under the license in `src/assets`.
