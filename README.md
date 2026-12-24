# Wise

Sun-marked tutor for English and French (with a Kinyarwanda interface), resonant voice, public speaking flow, and mission-oriented impromptu coaching. Offline-first PWA. Personal training target: 2027.

## Stack

- Client: Next.js, TypeScript, Tailwind CSS, Dexie (IndexedDB), Web Audio AudioWorklet, service worker
- API: Django, Django REST Framework, SimpleJWT
- Data: PostgreSQL in production, SQLite for local API without Docker
- Deploy: Docker Compose

## Local development

API (SQLite):

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_wise
python manage.py runserver
```

Client:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. Guest mode works fully offline after the first load. Sign-in talks to http://localhost:8000.

## Docker (low-bandwidth server)

```bash
docker compose up --build
```

- Web: http://localhost:3000
- API: http://localhost:8000

Set `DJANGO_SECRET_KEY` and optional `OPENAI_API_KEY` in the environment for production and live Socratic prompts. Without a model key, the tutor uses a local question bank derived from the mission profile.

## Product modules

1. Placement across listening, reading, writing, speaking (independent CEFR routes)
2. Language studio with SM-2 vocabulary and cached lesson packs
3. Voice studio: real-time F0 (YIN), RMS, pitch-match canvas
4. Speaking coach: teleprompter, filler detection, pause and WPM scoring
5. Mission tutor: Socratic prompts, dual acoustic/argument scorecards, knowledge feed
6. Weekly radar + last-write-wins sync queue when the network returns

UI languages: Kinyarwanda, English, French — switch without resetting session state.
