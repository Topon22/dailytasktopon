# Topon Mohonto — Portfolio & Task Monitor Dashboard

A modern, full-stack portfolio website with an integrated email task monitoring dashboard. Built with Next.js 16, TypeScript, Tailwind CSS, Prisma, and AI-powered daily task generation.

---

## 🚀 Features

### Landing Page
- **Hero Section** — Animated typing effect, particle animations, glassmorphism design
- **Stats Counter** — Animated counters for key metrics ($10M+ revenue, 500+ pipelines)
- **About** — Professional profile with contact details and languages
- **Experience Timeline** — Interactive career timeline with highlights
- **Skills** — Tabbed skill categories with animated progress bars
- **Projects** — Featured case studies with measurable results
- **Testimonials** — Client feedback cards with star ratings
- **AI Daily Tasks** — Personalized AI-generated daily career tasks (morning/midday/evening)
- **Contact** — Direct email and LinkedIn integration

### Dashboard (Login Required)
- **Dashboard Overview** — KPI cards, task trends chart, status donut, recent activity
- **Task Management** — Kanban board + list view, create/edit tasks, filters, search
- **Email Accounts** — Connected email account management with sync status
- **Reports** — Extraction accuracy gauge, task source analysis, charts
- **Settings** — General, notifications, keyword rules, integrations, team management
- **Authentication** — NextAuth.js with credentials provider, role-based access

### Demo Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@taskmonitor.com | admin123 |
| Manager | manager@taskmonitor.com | manager123 |
| User | user@taskmonitor.com | user123 |

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 + shadcn/ui
- **Database**: Prisma ORM (SQLite for dev, PostgreSQL for production)
- **Auth**: NextAuth.js v4
- **Animations**: Framer Motion
- **Charts**: Recharts
- **AI**: z-ai-web-dev-sdk (LLM for daily task generation)
- **Icons**: Lucide React

---

## 📦 Local Development

### Prerequisites
- Node.js 18+ or Bun
- npm/bun package manager

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/Topon22/dailytasktopon.git
cd dailytasktopon

# 2. Install dependencies
bun install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your values

# 4. Generate Prisma client and push schema
bun run db:generate
bun run db:push

# 5. Start the development server
bun run dev

# 6. Seed the database (in another terminal)
bun run db:seed

# 7. Open http://localhost:3000
```

---

## ☁️ Vercel Deployment (Step-by-Step)

### Step 1: Set Up PostgreSQL Database

Since Vercel's serverless functions don't support SQLite, you need a PostgreSQL database.

**Option A: Neon (Recommended - Free Tier)**
1. Go to [neon.tech](https://neon.tech) and create a free account
2. Create a new project
3. Copy the connection string (looks like `postgresql://user:pass@ep-xxx.neon.tech/dbname?sslmode=require`)

**Option B: Vercel Postgres**
1. In your Vercel dashboard, go to Storage → Create Database → Postgres
2. Copy the connection string

**Option C: Supabase**
1. Go to [supabase.com](https://supabase.com) and create a project
2. Copy the PostgreSQL connection string from Settings → Database

### Step 2: Update Prisma for PostgreSQL

Before deploying, change the Prisma provider in `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"    // Change from "sqlite" to "postgresql"
  url      = env("DATABASE_URL")
}
```

Then create the initial migration:

```bash
# Set DATABASE_URL to your PostgreSQL connection string
export DATABASE_URL="postgresql://user:pass@ep-xxx.neon.tech/dbname?sslmode=require"

# Generate Prisma client
bun run db:generate

# Create and apply migration
bunx prisma migrate dev --name init
```

### Step 3: Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Configure environment variables:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Your PostgreSQL connection string |
| `NEXTAUTH_SECRET` | Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` |

4. Click **Deploy**

### Step 4: Seed the Database

After deployment, visit: `https://your-app.vercel.app/api/seed`

This will create demo users, email accounts, tasks, and notifications.

### Step 5: Login

Use the demo credentials above to log in to the dashboard.

---

## 📁 Project Structure

```
├── prisma/
│   └── schema.prisma          # Database schema
├── public/                     # Static assets (images, logo)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts  # NextAuth handler
│   │   │   ├── accounts/route.ts            # Email accounts API
│   │   │   ├── daily-tasks/route.ts         # AI daily tasks API
│   │   │   ├── notifications/               # Notifications API
│   │   │   ├── seed/route.ts                # Database seeder
│   │   │   ├── stats/route.ts               # Dashboard stats API
│   │   │   └── tasks/                       # Tasks CRUD API
│   │   ├── globals.css        # Custom styles & theme
│   │   ├── layout.tsx         # Root layout with AuthProvider
│   │   └── page.tsx           # Main page (Landing + Dashboard)
│   ├── components/
│   │   ├── auth-provider.tsx  # NextAuth SessionProvider wrapper
│   │   └── ui/                # shadcn/ui components
│   ├── hooks/                 # Custom React hooks
│   └── lib/
│       ├── auth.ts            # Auth config export
│       ├── db.ts              # Prisma client singleton
│       └── utils.ts           # Utility functions
├── .env.example               # Environment variable template
├── docker-compose.yml         # Local PostgreSQL setup
├── next.config.ts             # Next.js configuration
├── package.json               # Dependencies & scripts
├── tailwind.config.ts         # Tailwind CSS configuration
└── vercel.json                # Vercel deployment config
```

---

## 🎨 Design System

- **Theme**: Dark mode with deep navy background (`#0a0f1a`)
- **Accent**: Emerald/teal gradient system
- **Effects**: Glassmorphism, glow effects, animated gradients
- **Typography**: Geist Sans (body) + Geist Mono (code)
- **Animations**: Framer Motion page transitions, scroll reveals, counter animations

---

## 📄 License

© 2025 Topon Mohonto. All rights reserved.
