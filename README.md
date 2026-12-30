# Ninja Rush

A candy-bright endless-runner browser game with accounts, a global leaderboard, player profiles and three roles (user, worker, admin).

**Live link:** _add your Vercel URL here_

## Tech stack
Next.js 16 (App Router, JavaScript), React 19, Tailwind CSS 4, MongoDB Atlas (official driver), `bcryptjs` + `jose` (httpOnly cookie login), Vercel Blob (avatars), HTML canvas, WebAudio.

## Screenshots
![Home](docs/screenshot-home.png)
![Game](docs/screenshot-game.png)
![Leaderboard](docs/screenshot-leaderboard.png)

## Run locally
Needs Node.js 20.19 or newer and a MongoDB database.

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run seed                 # WARNING: deletes users, scores, announcements and settings first
npm run dev                  # http://localhost:3000
```

| Environment variable | What it is |
|---|---|
| `MONGODB_URI` | database connection string |
| `MONGODB_DB` | database name (`ninja_rush`) |
| `JWT_SECRET` | random string, 16 characters or more |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob token, for avatar upload |
| `NEXT_PUBLIC_SITE_URL` | public address of the site (not read by the code yet) |
| `SEED_PASSWORD` | optional, replaces the demo passwords when seeding |

### Demo accounts (local use only)
| Role | Email | Password |
|---|---|---|
| admin | admin@ninjarush.test | Admin1234 |
| worker | worker@ninjarush.test | Worker1234 |
| user | user@ninjarush.test | Ninja1234 |

On a live database always set `SEED_PASSWORD`, because these passwords are public.

## Roles
| Role | Can do |
|---|---|
| Guest | view pages, play in practice mode (scores not saved) |
| User | save scores, edit profile and avatar, delete own scores |
| Worker | all of the above, moderate scores, manage announcements |
| Admin | all of the above, manage users and game settings |

Permissions are checked on the server in the API routes and pages.

## How to play
| Action | Keyboard | Touch / mouse |
|---|---|---|
| Jump (hold for higher) | Space, Arrow Up, W | tap or click |
| Duck | Arrow Down, S | swipe down |
| Katana (cuts things marked CUT) | X or J | sword button |
| Pause | P or Esc | pause button |

In mirror mode on a phone, hold to duck and swipe down to jump. The game is visual and cannot be played with a screen reader.

## Anti-cheat
The server rejects impossible runs, allows one save every 3 seconds and flags suspicious runs, which do not count until a worker unflags them. A browser game can never be 100% cheat-proof: these are mitigations only.
