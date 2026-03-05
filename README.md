# 📖 My Life Journal — Full-Stack App

A beautiful personal diary & life journal with a **Node.js + Express + MongoDB** backend.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```
Open `.env` and set your MongoDB URI:

**Local MongoDB:**
```
MONGO_URI=mongodb://localhost:27017/myjournal
```

**MongoDB Atlas (Cloud — recommended):**
```
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/myjournal?retryWrites=true&w=majority
```

### 3. (Optional) Seed demo data
```bash
npm run seed
```

### 4. Start the server
```bash
# Production
npm start

# Development (auto-restart on changes)
npm run dev
```

### 5. Open your journal
Visit **http://localhost:5000** in your browser 🎉

---

## 📁 Project Structure

```
my-life-journal/
├── server.js              ← Express app entry point
├── .env.example           ← Environment variables template
├── package.json
│
├── models/
│   ├── Entry.js           ← Journal entry schema
│   ├── Goal.js            ← Goals & habits schema
│   ├── Memory.js          ← Memory board schema
│   └── User.js            ← User auth schema
│
├── routes/
│   ├── entries.js         ← CRUD + search + export
│   ├── goals.js           ← Goals & habits API
│   ├── memories.js        ← Memory board API
│   ├── stats.js           ← Analytics & insights
│   └── auth.js            ← Register/login with JWT
│
├── scripts/
│   └── seed.js            ← Populate demo data
│
└── public/
    └── index.html         ← Frontend (served by Express)
```

---

## 🔌 API Reference

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server & DB status |

### Entries
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/entries` | List entries (filter, search, paginate) |
| GET | `/api/entries/:id` | Get single entry |
| POST | `/api/entries` | Create new entry |
| PUT | `/api/entries/:id` | Update entry |
| PATCH | `/api/entries/:id/favorite` | Toggle favorite |
| DELETE | `/api/entries/:id` | Delete entry |
| GET | `/api/entries/export/all` | Download all entries as .txt |

**Query params for GET /api/entries:**
```
?mood=Happy          filter by mood
&tag=gratitude       filter by tag
&search=coffee       full-text search
&page=1              pagination
&limit=20            results per page
&sort=newest         newest | oldest | longest
&favorite=true       only favorites
```

### Goals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/goals` | All goals (`?type=daily` or `?type=life`) |
| POST | `/api/goals` | Create goal |
| PATCH | `/api/goals/:id/toggle` | Toggle daily goal done |
| PATCH | `/api/goals/:id/progress` | Update life goal % |
| DELETE | `/api/goals/:id` | Delete goal |

### Stats
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats` | Full analytics: streak, word counts, mood breakdown, top tags, last 30 days |

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user (requires `Authorization: Bearer <token>`) |

---

## 🗄️ MongoDB Atlas Setup (Free Cloud DB)

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas) and create a free account
2. Create a new **Free Tier** cluster (M0)
3. Create a database user under **Database Access**
4. Whitelist your IP under **Network Access** (or use `0.0.0.0/0` for all IPs)
5. Click **Connect → Connect your application** and copy the connection string
6. Replace `<password>` with your database user's password
7. Paste it as `MONGO_URI` in your `.env` file

---

## 🛡️ Security Features

- **Helmet.js** — sets secure HTTP headers
- **CORS** — configurable allowed origins
- **Rate limiting** — 100 requests per 15 minutes per IP
- **bcryptjs** — passwords hashed with salt rounds = 12
- **JWT auth** — stateless authentication (30-day tokens)
- **Mongoose validation** — input validation at the schema level

---

## 🌱 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Server port |
| `NODE_ENV` | `development` | Environment |
| `MONGO_URI` | `mongodb://localhost:27017/myjournal` | MongoDB connection string |
| `JWT_SECRET` | `dev_secret` | JWT signing secret (change in production!) |
| `JWT_EXPIRES_IN` | `30d` | Token expiry |
| `CLIENT_URL` | `*` | Allowed CORS origin |

---

## ☁️ Deploy to Production

**Render.com (free):**
1. Push to GitHub
2. Create new Web Service on render.com
3. Set build command: `npm install`
4. Set start command: `npm start`
5. Add environment variables in dashboard

**Railway.app:**
1. `railway init` → `railway up`
2. Add `MONGO_URI` environment variable

---

Built with ❤️ — Node.js · Express · MongoDB · Mongoose
