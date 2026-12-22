# TaskFlow

**Plan your work, track your progress.**

TaskFlow is a calm, focused personal task manager featuring a drag-and-drop Kanban board, due-date tracking, and daily progress insights.

## Live Demo

- **Live demo:** <!-- Add deployed URL here -->
- **Demo note:** Click **Try the demo** on the landing, login, or sign-up page — no sign-up needed. It resets and seeds 8 sample tasks so you can explore immediately.

## Features

- **Dashboard Insights:** Time-of-day greeting, 4 status stat cards (Total, To do, In progress, Done), a Recharts donut chart by status, and a "Due soon" list highlighting overdue tasks.
- **Drag-and-Drop Kanban Board:** Organize tasks across **To do**, **In progress**, and **Done** columns with `@dnd-kit`, search by title, filter by status/priority/tag, and sort by due date, priority, or creation date.
- **Task Modal & Safe Deletion:** Create and edit tasks with title, description, status, priority, due date, and tag, plus an in-modal delete confirmation.
- **Authentication & Profile:** JWT authentication (`bcryptjs` + `jsonwebtoken`), protected routes, demo account reset, and profile updates (name & password).
- **Responsive Design:** Desktop sidebar navigation and a mobile bottom tab bar tested down to 375px wide.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios, `@dnd-kit/core`, `@dnd-kit/sortable`, Recharts, `react-hot-toast`, `lucide-react`
- **Backend:** Node.js, Express (ES modules), Mongoose (MongoDB), `bcryptjs`, `jsonwebtoken`, `express-validator`, `helmet`, `cors`, `express-rate-limit`, `dotenv`, `morgan`

## Screenshots

<!-- Add screenshots of Landing, Dashboard, and Kanban Board here -->
- *Dashboard* — *(coming soon)*
- *Kanban Board* — *(coming soon)*

## Running Locally

### 1. Clone the repository

```bash
git clone https://github.com/aliyalmas/taskflow.git
cd taskflow
```

### 2. Configure environment variables

**Backend (`server/.env`):**
```bash
cp server/.env.example server/.env
```
| Variable | Description | Example |
| --- | --- | --- |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key for signing JWTs | `your_long_random_secret` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |

**Frontend (`client/.env`):**
```bash
cp client/.env.example client/.env
```
| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Backend base URL | `http://localhost:5000` |

### 3. Install dependencies & start dev servers

In terminal 1 (backend):
```bash
cd server
npm install
npm run dev
```

In terminal 2 (frontend):
```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

Built by [Aliya Almas](https://aliya-almas.vercel.app)
