# Developer Guide

This guide covers the architecture, database management, and deployment process for the AI Performance Hub.

## 🛠️ Infrastructure

### Database (PostgreSQL)
We use **Neon** (Serverless PostgreSQL) as the primary database.
- **Connection**: Managed via Prisma ORM.
- **Pooling**: In production, use the pooled connection string (`-pooler`).
- **Direct**: In development/migrations, use the direct connection string to avoid transaction timeouts (Error P1001).

Environment Variables (`.env`):
```env
DATABASE_URL="postgresql://user:pass@ep-xyz-pooler.region.neon.tech/neondb..."
DATABASE_URL_UNPOOLED="postgresql://user:pass@ep-xyz.region.neon.tech/neondb..."
NEXT_PUBLIC_APP_URL="http://localhost:3000"
CRON_SECRET="your_secret_key"
```

### Script Reference

The project includes several utility scripts in `scripts/`:

| Command | Script | Purpose |
|---------|--------|---------|
| `npx tsx scripts/manual-sync.ts` | `manual-sync.ts` | Fetches latest 6 models from Hugging Face (or snapshot) and upserts them to DB. |
| `npx tsx scripts/backfill-history.ts` | `backfill-history.ts` | Generates 30 days of historical data for Charts based on current scores. |
| `npx tsx scripts/reset-dataset.ts` | `reset-dataset.ts` | **DANGER**: Wipes all data (Models, Tasks, Results) for a clean slate. |

## 🚀 Deployment

The application is optimized for **Vercel**.

1.  **Push to GitHub**.
2.  **Import to Vercel**.
3.  **Configure Environment Variables**:
    - Add `DATABASE_URL` (Pooled)
    - Add `DATABASE_URL_UNPOOLED` (Direct)
    - Add `CRON_SECRET`
4.  **Deploy**.

### Post-Deployment
The `package.json` includes a `postinstall` script (`prisma generate`) which runs automatically on Vercel.

## 📡 API Documentation

### Models
`GET /api/v1/models`
- Returns list of active models.
- Query params: `provider` (optional).

### Benchmarks
`GET /api/v1/benchmarks`
- Returns benchmark results.
- Query params: `modelId`, `taskId`, `limit`.

### Trends
`GET /api/v1/trends`
- Returns aggregated historical data.
- Query params: `taskId` (required), `interval` (default: daily).

## 🧪 Testing

Run linting before pushing:
```bash
npm run lint
```
