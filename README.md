# GuessNumber Arena

A tiny 3-service microservices app for CI/CD practice. Pick a name, guess a number 1–100, land on the leaderboard.

```
          +------------+          +---------------+          +---------+
  user -->|  frontend  |-- REST ->|  game-service |--(win)-->|         |
          |  :3000     |          |  :4001        |          |         |
          +------------+          +---------------+          | mongo   |
                 \                                           | :27017  |
                  \---------- REST -------> leaderboard-service :4002 |
                                                                      |
                                                           +---------+
```

## Services

| Service             | Port | DB            | Depends on             |
|---------------------|------|---------------|------------------------|
| frontend            | 3000 | —             | game, leaderboard      |
| game-service        | 4001 | gamedb        | mongo, leaderboard     |
| leaderboard-service | 4002 | leaderboarddb | mongo                  |

Each service exposes `GET /health` (always 200) and `GET /ready` (200 only when its DB / dependencies are reachable). Logs are JSON (`pino`). All containers run as a non-root `app` user on `node:20-alpine` and handle `SIGTERM` for graceful shutdown.

## Run locally with Docker

```bash
docker compose up --build
```

Then open <http://localhost:3000>.

Stop with `Ctrl+C`; remove volumes with `docker compose down -v`.

## Run a single service without Docker

Each service is independently buildable. From its directory:

```bash
npm install
MONGO_URL=mongodb://localhost:27017/gamedb npm start
```

Frontend extras: set `GAME_SERVICE_URL` and `LEADERBOARD_SERVICE_URL`.

## Environment variables

| Variable                   | Used by             | Example                                |
|----------------------------|---------------------|----------------------------------------|
| `PORT`                     | all                 | `3000` / `4001` / `4002`               |
| `MONGO_URL`                | game, leaderboard   | `mongodb://mongo:27017/gamedb`         |
| `GAME_SERVICE_URL`         | frontend            | `http://game-service:4001`             |
| `LEADERBOARD_SERVICE_URL`  | frontend, game      | `http://leaderboard-service:4002`      |

## API contracts

### game-service (`:4001`)

**`POST /rooms`** → create a new room with a hidden secret 1–100.
```json
201 { "id": "<roomId>", "status": "active", "attempts": 0 }
```

**`GET /rooms/:id`** → room state.
```json
200 { "id": "<roomId>", "status": "active|finished", "attempts": 3, "winner": null }
```

**`POST /rooms/:id/guess`** → body `{ "player": "alice", "number": 42 }`.
```json
200 { "result": "higher|lower|win", "attempts": 4 }
400 { "error": "player and number (1-100) required" }
404 { "error": "not found" }
409 { "error": "room finished", "winner": "bob" }
```
On `win`, the service POSTs `{ player, attempts }` to `leaderboard-service /scores` (best-effort; failures are logged, not fatal).

### leaderboard-service (`:4002`)

**`POST /scores`** → body `{ "player": "alice", "attempts": 7 }`.
```json
201 { "id": "<scoreId>", "player": "alice", "attempts": 7 }
400 { "error": "player and positive integer attempts required" }
```

**`GET /scores/top`** → top 10 players ordered by fewest attempts, then oldest-first.
```json
200 [ { "player": "alice", "attempts": 3, "at": "2026-11-15T12:00:00Z" }, ... ]
```

### frontend (`:3000`)

Server-rendered EJS. Routes:

| Method | Path                  | Purpose                                |
|--------|-----------------------|----------------------------------------|
| GET    | `/`                   | Home — enter player name               |
| POST   | `/play`               | Create a room, redirect to it          |
| GET    | `/rooms/:id`          | Game room UI                           |
| POST   | `/rooms/:id/guess`    | Submit a guess, re-render with hint    |
| GET    | `/leaderboard`        | Top 10 scores                          |

## Tests

Each service has a tiny Jest + Supertest file (`__tests__/server.test.js`) covering `/health` and one route. From a service dir:

```bash
npm install
npm test
```

Tests mount the Express app directly, so no running Mongo is required.

## Layout

```
guessnumber-arena/
├─ docker-compose.yml
├─ frontend/
│  ├─ Dockerfile
│  ├─ package.json
│  ├─ server.js
│  ├─ views/ (home, room, leaderboard)
│  └─ public/style.css
├─ game-service/
│  ├─ Dockerfile
│  ├─ package.json
│  ├─ server.js
│  ├─ routes/rooms.js
│  └─ models/Room.js
└─ leaderboard-service/
   ├─ Dockerfile
   ├─ package.json
   ├─ server.js
   ├─ routes/scores.js
   └─ models/Score.js
```

No Kubernetes, Helm, or CI/CD here on purpose — bring your own.
as
