# StudyScroll

A TikTok-style short-video platform for learning. Vertical swipeable lessons, a Study Center with progress tracking, a step-by-step upload flow, creator profiles, and a "Hire Teacher" tutoring path.

## What's in the box

```
studyscroll/
├── frontend/
│   └── index.html      ← the whole app: React + Tailwind-free custom CSS, mock data, no build step
└── backend/
    ├── server.js        ← Express API (works standalone with in-memory mock data)
    ├── schema.sql        ← MySQL schema, ready for production use
    ├── package.json
    └── .env.example
```

## Run the frontend (no install needed)

Just open `frontend/index.html` in a browser. It's a self-contained prototype (React + Babel loaded from CDN) running entirely on **mock data** — the four pages (Home Feed, Study Center, Upload, Profile) are fully interactive: like/bookmark videos, click a creator to open their teacher profile and "Hire," step through the upload flow, and edit your profile.

## Run the backend

```bash
cd backend
npm install
cp .env.example .env
npm start
```

The API starts on `http://localhost:4000` using in-memory mock data by default — no database required. Endpoints include:

- `GET /api/videos` — home feed
- `POST /api/videos` — upload a lesson
- `GET /api/teachers/:id` — teacher profile
- `POST /api/teachers/:id/hire` — send a tutoring request
- `GET/POST/DELETE /api/users/:id/bookmarks` — saved videos
- `GET /api/users/:id/progress` — study progress stats
- `GET/POST /api/users/:id/playlists` — exam playlists

### Connecting real MySQL storage

1. Create the database: `mysql -u root -p < schema.sql`
2. In `.env`, set `USE_MYSQL=true` and fill in `DB_HOST` / `DB_USER` / `DB_PASSWORD` / `DB_NAME`
3. Restart the server — reads will now hit MySQL (the video feed route is already wired as an example; extend the remaining routes the same way as you migrate off mock data)

## Wiring frontend to backend

The frontend currently uses its own local mock dataset so it works with zero setup. To connect it to the live API, replace the `videos`, `teachers`, etc. constants in `index.html` with `fetch('http://localhost:4000/api/...')` calls inside a `useEffect`.

## Design notes

Soft-blue theme built around a cornflower blue primary (`#3D6FE0`) with a warm highlighter-yellow accent (`#FFC857`) for streaks and progress. The signature UI element is the **focus ring** — a circular progress indicator wrapped around each creator's avatar in the feed, showing how much of that lesson you've watched, and reused on the Study Center's subject breakdown. Type pairs Space Grotesk (headings) with Inter (body) and JetBrains Mono for stats/timers.
