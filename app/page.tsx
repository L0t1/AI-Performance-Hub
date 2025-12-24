import Link from "next/link";

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-12">
      {/* Hero Section */}
      <section className="max-w-4xl mx-auto text-center mb-16">
        <h1 className="text-5xl font-bold mb-4">
          AI Performance Hub
        </h1>
        <p className="text-2xl text-secondary mb-2">by Lotuuu</p>
        <p className="text-xl text-secondary mb-8">
          Dynamic, live, daily-updated LLM benchmarking platform
        </p>
        <p className="text-lg max-w-2xl mx-auto mb-8">
          Answering one core question: <span className="italic font-semibold">&quot;How do LLMs actually perform — today — and how is that changing over time?&quot;</span>
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/dashboard"
            className="px-8 py-3 bg-accent text-white rounded-lg hover:opacity-90 transition-opacity font-semibold"
          >
            View Dashboard
          </Link>
          <Link
            href="/methodology"
            className="px-8 py-3 border border-border rounded-lg hover:bg-secondary/10 transition-colors font-semibold"
          >
            Methodology
          </Link>
        </div>
      </section>

      {/* Core Principles */}
      <section className="max-w-4xl mx-auto mb-16">
        <h2 className="text-3xl font-bold mb-8 text-center">Core Principles</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="border border-border rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-2">Freshness over hype</h3>
            <p className="text-secondary">Daily updates matter more than marketing claims.</p>
          </div>
          <div className="border border-border rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-2">Comparability over raw scores</h3>
            <p className="text-secondary">Context, trends, and variance matter.</p>
          </div>
          <div className="border border-border rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-2">Transparency over opacity</h3>
            <p className="text-secondary">Users should understand how results are produced.</p>
          </div>
          <div className="border border-border rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-2">Self-critique before execution</h3>
            <p className="text-secondary">Question assumptions, acknowledge limitations.</p>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="max-w-4xl mx-auto mb-16">
        <h2 className="text-3xl font-bold mb-8 text-center">What We Provide</h2>
        <div className="space-y-4">
          <div className="border-l-4 border-accent pl-6 py-3">
            <h3 className="font-semibold text-lg">Real-time Benchmark Data</h3>
            <p className="text-secondary">Daily-updated results from multiple LLMs across standardized tasks</p>
          </div>
          <div className="border-l-4 border-accent pl-6 py-3">
            <h3 className="font-semibold text-lg">Historical Tracking</h3>
            <p className="text-secondary">Immutable time-series data showing performance evolution</p>
          </div>
          <div className="border-l-4 border-accent pl-6 py-3">
            <h3 className="font-semibold text-lg">Interactive Visualizations</h3>
            <p className="text-secondary">Professional charts for comparison, trends, and capability profiles</p>
          </div>
          <div className="border-l-4 border-accent pl-6 py-3">
            <h3 className="font-semibold text-lg">Complete Transparency</h3>
            <p className="text-secondary">Documented methodology, known limitations, and data sources</p>
          </div>
        </div>
      </section>

      {/* Target Audience */}
      <section className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold mb-8 text-center">Who Uses This?</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="text-center p-4">
            <div className="text-2xl mb-2">🔬</div>
            <h3 className="font-semibold mb-1">AI Researchers</h3>
            <p className="text-sm text-secondary">Reliable comparative data</p>
          </div>
          <div className="text-center p-4">
            <div className="text-2xl mb-2">💻</div>
            <h3 className="font-semibold mb-1">Developers</h3>
            <p className="text-sm text-secondary">Model selection & optimization</p>
          </div>
          <div className="text-center p-4">
            <div className="text-2xl mb-2">🏢</div>
            <h3 className="font-semibold mb-1">Enterprises</h3>
            <p className="text-sm text-secondary">Procurement & risk evaluation</p>
          </div>
          <div className="text-center p-4">
            <div className="text-2xl mb-2">📚</div>
            <h3 className="font-semibold mb-1">Educators</h3>
            <p className="text-sm text-secondary">Teaching AI capabilities</p>
          </div>
          <div className="text-center p-4">
            <div className="text-2xl mb-2">📊</div>
            <h3 className="font-semibold mb-1">Analysts</h3>
            <p className="text-sm text-secondary">Market & trend tracking</p>
          </div>
          <div className="text-center p-4">
            <div className="text-2xl mb-2">🔍</div>
            <h3 className="font-semibold mb-1">Product Teams</h3>
            <p className="text-sm text-secondary">Validate model upgrades</p>
          </div>
        </div>
      </section>
    </div>
  );
}
