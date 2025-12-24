# AI Performance Hub 🚀

A professional benchmarking platform for Large Language Models (LLMs), featuring real-time performance tracking, historical trends, and side-by-side model comparison.

![Dashboard Preview](https://placehold.co/800x400?text=AI+Performance+Hub+Dashboard)

## Features

- **📊 Interactive Dashboard**: Real-time overview of top-performing models (GPT-4o, Llama 3.1, Claude 3.5, etc.).
- **⚔️ Head-to-Head Comparison**: Compare any two models side-by-side with Radar capability charts.
- **📈 Historical Trends**: Track performance metrics over time (30-day history).
- **📝 Methodology Transparency**: Detailed documentation of scoring and data sources.
- **🌑 Dark Mode**: Fully responsive UI with automatic dark mode support.

## Quick Start

1.  **Clone the repository**
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Setup Database** (See [DEVELOPERS.md](DEVELOPERS.md) for details) or simply use the provided environment:
    ```bash
    # (Ensure .env is configured)
    npx prisma generate
    ```
4.  **Run Development Server**:
    ```bash
    npm run dev
    ```
5.  Open [http://localhost:3000](http://localhost:3000)

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: PostgreSQL (Neon Serverless)
- **ORM**: Prisma
- **Styling**: Tailwind CSS
- **Visualization**: Recharts
- **Language**: TypeScript

## License

MIT
