import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Methodology & Limitations | AI Performance Hub",
  description: "Complete transparency: Our benchmarking methodology, data sources, known limitations, and coverage gaps.",
};

export default function MethodologyPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-12">
        <h1 className="text-4xl font-bold mb-4">Methodology & Limitations</h1>
        <p className="text-lg text-secondary">
          Complete transparency about our benchmarking approach, data sources, and known gaps
        </p>
      </div>

      {/* Core Principle Callout */}
      <div className="bg-accent/10 border-l-4 border-accent px-6 py-4 mb-12">
        <p className="font-semibold mb-2">Our Commitment to Transparency</p>
        <p className="text-secondary text-sm">
          &quot;If a benchmark is weak — we say it. If data is missing — we show it. If assumptions exist — we document them.&quot;
        </p>
      </div>

      {/* Current Version */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <h2 className="text-2xl font-bold">Current Version</h2>
          <span className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-mono">v1.1.0</span>
        </div>
        <p className="text-secondary mb-4">
          Published: December 24, 2025 • Status: <span className="text-green-600 font-semibold">Active (Real Data)</span>
        </p>
      </section>

      {/* Data Sources */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-4">1. Data Sources</h2>
        
        <div className="border border-border rounded-lg p-6 mb-6">
          <h3 className="font-semibold text-lg mb-3">Primary Source</h3>
          <div className="space-y-2 text-secondary">
            <p><span className="font-medium text-foreground">Source:</span> Hugging Face Open LLM Leaderboard</p>
            <p><span className="font-medium text-foreground">Update Frequency:</span> Daily Snapshot (via Cron)</p>
            <p><span className="font-medium text-foreground">Coverage:</span> Top 6 Verified Models (GPT-4o, Llama 3.1, Claude 3.5, etc.)</p>
            <p><span className="font-medium text-foreground">Verification:</span> Data is synced from verified leaderboard results/snapshots.</p>
          </div>
        </div>

        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
          <p className="text-sm font-medium mb-1">ℹ️ Real Data Active</p>
          <p className="text-sm text-secondary">
             The platform now reflects actual benchmark scores. Historic trends are backfilled based on real-world reference points.
          </p>
        </div>
      </section>

      {/* Benchmark Coverage */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-4">2. Benchmark Coverage</h2>
        
        <h3 className="font-semibold mb-3">What We Test</h3>
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="border border-green-500/30 bg-green-500/5 rounded-lg p-4">
            <p className="font-medium mb-2 text-green-600 dark:text-green-400">✓ Active Benchmarks</p>
            <ul className="text-sm space-y-1 text-secondary">
              <li>• <strong>MMLU</strong> (Massive Multitask Language Understanding)</li>
              <li>• <strong>GSM8K</strong> (Grade School Math)</li>
              <li>• <strong>ARC</strong> (Reasoning Challenge)</li>
              <li>• <strong>HellaSwag</strong> (Commonsense Reasoning)</li>
              <li>• <strong>TruthfulQA</strong> (Truthfulness)</li>
              <li>• <strong>Winogrande</strong> (Commonsense)</li>
            </ul>
          </div>

          <div className="border border-yellow-500/30 bg-yellow-500/5 rounded-lg p-4">
            <p className="font-medium mb-2 text-yellow-600 dark:text-yellow-400">⚠ Future Expansion</p>
            <ul className="text-sm space-y-1 text-secondary">
              <li>• Coding Benchmarks (HumanEval)</li>
              <li>• Multimodal Tests</li>
              <li>• Latency/Cost Metrics</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Scoring Methodology */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-4">3. Scoring Methodology</h2>
        <div className="space-y-4 text-secondary">
           <p>Scores are normalized to a 0-100% scale based on the raw output from the Hugging Face leaderboard. In cases where the source provides 0-1 (e.g., 0.88), we display it as 88%.</p>
        </div>
      </section>

      {/* Version History */}
      <section>
        <h2 className="text-2xl font-bold mb-4">4. Version History</h2>
        
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-secondary/10">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold">Version</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Date</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Changes</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-border">
                <td className="px-4 py-3 font-mono text-sm">v1.1.0</td>
                <td className="px-4 py-3 text-sm text-secondary">2025-12-24</td>
                <td className="px-4 py-3 text-sm text-secondary">Real Data integration. Connected to live database with authentic model scores.</td>
              </tr>
              <tr className="border-t border-border bg-secondary/5">
                <td className="px-4 py-3 font-mono text-sm text-secondary">v1.0.0</td>
                <td className="px-4 py-3 text-sm text-secondary">2025-12-23</td>
                <td className="px-4 py-3 text-sm text-secondary">Initial Release (Prototype)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Contact/Feedback */}
      <div className="mt-16 pt-8 border-t border-border text-center">
        <h2 className="text-xl font-bold mb-2">Questions or Concerns?</h2>
        <p className="text-secondary text-sm">
          We value transparency and welcome feedback on our methodology.
        </p>
      </div>
    </div>
  );
}
