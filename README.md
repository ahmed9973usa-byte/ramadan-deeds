# Ramadan Deeds 🏮

**Light a lantern for every day of good deeds.** A phone-first Ramadan companion that turns prayers, fasting, Quran, dhikr and kindness into a glowing row of 30 lanterns, with iftar and suhoor countdowns, a full mushaf reader powered by the Quran Foundation API, and a family circle that cheers each other on.

Built for the **Ramadan Global Buildathon 2026** (build week Dec 7 to 13, 2026).

- **Live app:** _added after deploy_
- **Demo video:** _YouTube link_
- **Sign-in:** none. Open the link and use it. Tap **Try a sample month** on Today to see a full Ramadan (day 26, night 27) without entering anything.

## Who it's for and why
Families and individuals who want to make the most of Ramadan. Most trackers are plain checklists that get abandoned by day ten. Ramadan Deeds makes consistency visible and beautiful (a lantern lights up for each good day), keeps the Quran at the centre (read by mushaf page, tap any ayah for its meaning and tafsir, listen with ayah highlighting and repeat for memorising), and makes it social in a gentle way: a family circle sees each other's progress and sends cheers, without public leaderboards or ranking strangers.

## Features
- **Today:** prayers, fasting, Quran pages, dhikr, charity and custom deeds; points, streaks and levels; iftar/suhoor countdown with offline prayer times (PrayTimes formulas, 32 cities, GPS or custom coordinates, moon-sighting shift).
- **Lantern journey:** 30 lanterns, badges, Laylat al-Qadr mode in the last ten nights.
- **Quran reader:** full-screen paper mushaf, 604 Madani pages, 3D page flip, night page, bookmarks and khatm tracking.
- **Quran Foundation integration:** Uthmani text, translation in the user's language, tafsir (Ibn Kathir; Tafsir al-Muyassar in Arabic) and recitation from every reciter the API offers, with ayah highlighting, repeat ×3 / loop and automatic page turns.
- **Hadith and deed of the day** (30 referenced hadith), **tasbih**, **shareable daily card**, **Ramadan recap story**.
- **Family circle** with "Family today" rings and cheers. On the web it needs no account: pick a name, share a 6-letter code. Code `FAMDEMO` (or the "Try the demo family" button) joins a sample family.
- **6 languages:** English, العربية, Español, Français, اردو, Русский, with right-to-left layout.
- **Installable PWA**, works offline after the first visit.

## How it's built
| Part | What |
|---|---|
| `public/index.html` | The whole app: vanilla HTML/CSS/JS, no framework, no build step |
| `public/sw.js`, `manifest.webmanifest` | Offline cache and install |
| `netlify/functions/qf.mjs` | Serverless proxy for the **Quran Foundation Content API v4**. Gets an OAuth2 client-credentials token (the secret stays on the server), serves `/api/quran` (the whole mushaf in one CDN-cached response) and allow-listed read-only `/api/qf/*` calls (translations, tafsir, recitations) |
| `netlify/functions/circle.mjs` | Family circles on Netlify Blobs: anonymous device id + private key (only you can write your row), nickname, shared progress counts and cheers, plus the `FAMDEMO` sample family |
| `public/quran.json` | Bundled Tanzil text, used only if the Quran Foundation API is unreachable |
| `artifact/quran.json` | Tanzil text bundle used only by the Claude artifact version, which cannot call outside APIs |
| `tools/` | Translation sources for the 6 languages and the scripted demo-video recorder |

### Quran Foundation endpoints used
`/chapters`, `/quran/verses/uthmani`, `/verses/by_key/{key}?translations=`, `/tafsirs/{id}/by_ayah/{key}`, `/resources/translations`, `/resources/tafsirs`, `/resources/recitations`, `/recitations/{id}/by_chapter/{ch}`.

## Run it yourself
1. Create a Backend/server app at [dev-console.quran.foundation](https://dev-console.quran.foundation/projects) to get a client ID and secret.
2. `npm install`, then deploy this repo to Netlify (publish dir `public`, functions in `netlify/functions`, no build command).
3. Set environment variables `QF_CLIENT_ID` and `QF_CLIENT_SECRET` (optional: `QF_ENV=prelive`, `QF_SCOPE`).
4. Check `https://<your-site>/api/health`, then open the site.

Locally: `npx netlify-cli dev`.

## Tools used
- **Claude (Anthropic)**: Claude Opus in claude.ai Projects and Claude Code designed and wrote the app with me, ran the tests and recorded the demo video.
- **Claude artifacts** for the first hosted version (with Claude's built-in database for the family circle).
- **Quran Foundation Content API** for Quran text, translations, tafsir and audio.
- **Netlify** (static hosting and functions), **GitHub**.
- **Playwright + ffmpeg** to record and score the demo video.
- Data: PrayTimes.org formulas, quran-meta page map (MIT), Google Fonts (Amiri Quran, Readex Pro).

## Notes and credits
- Points, lanterns and badges are motivation only. They are not a measure of reward, which is with Allah alone.
- The hadith selection and point values are awaiting review by a qualified scholar.
- Quran text, translations, tafsir and recitations © their respective owners, served through the Quran Foundation API and shown unchanged.
