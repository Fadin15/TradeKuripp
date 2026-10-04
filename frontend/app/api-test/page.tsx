"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api/client";

export default function ApiTestPage() {
  const [result, setResult] = useState("Testing API...");

  useEffect(() => {
    apiFetch<{ status: string }>("/health")
      .then((data) => {
        setResult(JSON.stringify(data, null, 2));
      })
      .catch((error: Error) => {
        setResult(`Error: ${error.message}`);
      });
  }, []);

  return (
    <main className="min-h-screen bg-background p-8 text-foreground">
      <h1 className="text-2xl font-semibold">API Connection Test</h1>

      <pre className="mt-6 rounded-xl border border-border bg-surface p-6">
        {result}
      </pre>
    </main>
  );
}