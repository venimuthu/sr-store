# SR Department Store — WhatsApp AI Order Assistant

> Smart WhatsApp chatbot for retail shops | Tamil Nadu, India

## Project Structure

```
sr-store/
├── backend/          # Node.js + Express API
│   ├── src/
│   │   ├── app.js                  # Entry point
│   │   ├── routes/
│   │   │   ├── products.js         # Product CRUD + stock management
│   │   │   ├── orders.js           # Order creation + status updates
│   │   │   ├── customers.js        # Customer management
│   │   │   ├── categories.js       # Category CRUD
│   │   │   ├── analytics.js        # Dashboard metrics + AI insights
│   │   │   ├── broadcasts.js       # WhatsApp offer broadcasts
│   │   │   ├── ai.js               # AI generation endpoints
│   │   │   └── webhook.js          # WhatsApp Business API webhook
│   │   ├── services/
│   │   │   ├── aiChat.js           # GPT-4o ordering engine + Whisper
│   │   │   └── whatsapp.js         # Meta Cloud API client
│   │   └── middleware/
│   │       └── auth.js             # API key auth
│   ├── prisma/
│   │   ├── schema.prisma           # PostgreSQL schema (9 tables)
│   │   └── seed.js                 # Demo data (31 products, 5 customers)
│   ├── package.json
│   └── .env.example
│
├── frontend/         # Next.js 14 + Tailwind CSS
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx            # Main dashboard
│   │   │   ├── globals.css
│   │   │   └── products/page.tsx   # Product inventory
│   │   ├── components/
│   │   │   ├── ui/Navbar.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── MetricCard.tsx
│   │   │   │   ├── OrdersTable.tsx
│   │   │   │   ├── HourlyChart.tsx
│   │   │   │   ├── AIInsights.tsx
│   │   │   │   ├── TopProducts.tsx
│   │   │   │   ├── ActiveOffers.tsx
│   │   │   │   └── BroadcastModal.tsx
│   │   │   └── whatsapp/
│   │   │       └── ChatWindow.tsx  # Full WA chat UI
│   │   └── lib/
│   │       └── api.ts              # Typed API client
│   ├── package.json
│   ├── next.config.js
│   └── tailwind.config.js
│
└── deployment/
    ├── railway.toml                # Backend deployment config
    └── vercel.json                 # Frontend deployment config
```

## Quick Start

### Backend

```bash
cd backend
npm install
cp .env.example .env        # fill in your values
npx prisma generate
npx prisma migrate dev --name init
node prisma/seed.js         # seeds demo data, prints DEFAULT_STORE_ID
npm run dev                 # runs on http://localhost:4000
```

### Frontend

```bash
cd frontend
npm install
# create .env.local:
# NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev                 # runs on http://localhost:3000
```

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:

| Variable | Where to get it |
|---|---|
| `DATABASE_URL` | Railway PostgreSQL dashboard |
| `OPENAI_API_KEY` | platform.openai.com/api-keys |
| `WA_ACCESS_TOKEN` | Meta Business — permanent system user token |
| `WA_PHONE_NUMBER_ID` | Meta Developer Console |
| `WA_APP_SECRET` | Meta app settings |
| `WA_VERIFY_TOKEN` | Any string you choose |
| `DEFAULT_STORE_ID` | Printed by seed.js after first run |
| `ADMIN_WA_PHONE` | Owner WhatsApp for new order alerts |

## Deploy

```bash
# Backend → Railway
railway up

# Frontend → Vercel
vercel --prod
```

## Tech Stack

- **Frontend**: Next.js 14, React 18, Tailwind CSS, Recharts, SWR
- **Backend**: Node.js, Express, Prisma ORM
- **Database**: PostgreSQL
- **AI**: OpenAI GPT-4o (ordering), Whisper (voice transcription)
- **Messaging**: WhatsApp Business Cloud API (Meta)
- **Hosting**: Vercel (frontend) + Railway (backend + DB)

## Features

- AI-powered ordering in English and Tamil (தமிழ்)
- Voice-to-text ordering via OpenAI Whisper
- Real-time cart management with inventory validation
- Atomic order creation (stock deduction in one transaction)
- WhatsApp status updates at every delivery stage
- Admin notification on new orders
- AI-generated broadcast messages
- Customer reorder reminders
- Live analytics dashboard

---

Built for SR Department Store, Tambaram, Tamil Nadu, India 🙏
