# AFL Manager

A single-player Australian Rules football management simulator built with Vue 3 + Vite.
Create your manager, take charge of an AFL club and guide them through the season —
manage the squad, set tactics, simulate matches, handle staff and finances, and keep the board happy.

## Features

- Manager creation and career mode — start your journey with the Melbourne Demons
- Squad management with player stats and selection
- Match simulation with live scoreboard and tactical adjustments
- 3D match viewer (Three.js) — watch the game live on an oval with players, ball and goal animations driven by the sim
- FM-style day-sync engine — Continue button in the top bar simulates the calendar day by day (injuries, training, morale, weekly finances, news) and stops on match days
- Season standings, team stats, calendar and inbox
- Staff hiring, club finances and board expectations
- Job centre for career moves between clubs
- PWA support with offline page

## Tech Stack

- [Vue 3](https://vuejs.org/) (`<script setup>`) + [Vite](https://vite.dev/)
- [Playwright](https://playwright.dev/) end-to-end tests
- Vercel deployment config included

## Project Setup

```sh
npm install
```

### Development (hot-reload, port 3000)

```sh
npm run dev
```

### Production build

```sh
npm run build
```

### End-to-end tests

First time only, install the Playwright browser:

```sh
npx playwright install chromium
```

Then run the suite (auto-starts the dev server on port 3000):

```sh
npm test
```
