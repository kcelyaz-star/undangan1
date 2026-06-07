# Undangan — Wedding Invitation Website

Vanilla HTML/CSS/JS static site. No build step, no package manager, no server.

## Quick start

Open `index.html` in a browser. That's it.

## Dev commands

None. No CI, no lint, no test, no typecheck.

## URL personalization

Append `?to=Nama+Tamu` to the URL to set the guest name on the welcome screen (e.g. `index.html?to=Mr%20John`).

## Architecture

| Path | Role |
|---|---|
| `index.html` | Single-page app — all sections in one file |
| `style.css` | All styles, CSS custom properties for theming (Gold/Pink palette) |
| `script.js` | All JS — GSAP anims, canvas hearts, music, countdown, RSVP, gallery lightbox, clipboard, maps modal, admin panel, WhatsApp share |
| `assets/` | Images (groom.png, bride.png, wreath.png, gallery_1-4.png, wedding-music.mp3) |

- **No backend** — RSVP/wishes persist in `localStorage` only. Default wishes are prepopulated on first load.
- **CDN deps** — GSAP 3.12.2, FontAwesome 6.4.0, Google Fonts. No npm.
- **Music** — `assets/wedding-music.mp3`, starts on welcome-screen button click (browser autoplay policy).

## Page sections (in order)

1. **Preloader** — fullscreen spinner, fades out on `window.load`
2. **Welcome screen** — guest name via `?to=`, click to enter
3. **Hero** — GSAP entrance animation, scroll indicator
4. **The Couple** — groom & bride cards
5. **Ayat & Doa** — Q.S. Ar-Rum:21 + terjemahan
6. **Love Story Timeline** — 4 momen (alternating left/right on desktop, single-column on mobile)
7. **Event Details** — countdown timer, Akad & Resepsi cards with Google Maps embed + fullscreen modal
8. **Gallery** — 4 photos with lightbox
9. **RSVP & Wishes** — form + guestbook with localStorage persistence
10. **Digital Gift** — bank cards with clipboard copy
11. **Footer** — thank-you + WhatsApp share button

## Special URLs

| URL | Effect |
|---|---|
| `?to=Nama+Tamu` | Sets guest name on welcome screen |
| `?admin=true` | Opens admin RSVP panel (table of all responses, export to clipboard) |

## Key gotchas

- Wedding target date is hardcoded in `script.js:19` — update if needed.
- Admin panel reads `wedding_wishes` from localStorage (same key as RSVP form).
- Bank account numbers and Instagram handles have `[PLACEHOLDER]` values — search `index.html` for `[NO REKENING` and `[isi_username` to replace.
- The `SKILL.md` and `.agents/` directory are stub/placeholder files for OpenCode skills, unrelated to the web app.
