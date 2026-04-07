"use client";
import { useState } from "react";
import NoteInput from "@/components/NoteInput";
import SummaryBox from "@/components/SummaryBox";
import AskNotes from "@/components/AskNotes";
import Flashcards from "@/components/Flashcards";
import PlacementPanel from "@/components/PlacementPanel";
import UploadedFiles from "@/components/UploadedFiles";

type Tab = "summarize" | "ask" | "flashcards" | "placement" | "uploads";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "summarize", label: "Summarize", icon: "🧠" },
  { id: "ask", label: "Ask Notes", icon: "💬" },
  { id: "flashcards", label: "Flashcards", icon: "🃏" },
  { id: "placement", label: "Placement", icon: "🎯" },
  { id: "uploads", label: "Uploads", icon: "☁" },
];

export default function Home() {
  const [notes, setNotes] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("summarize");
  const [summary, setSummary] = useState("");
  const [bullets, setBullets] = useState<string[]>([]);
  const [summarizing, setSummarizing] = useState(false);
  const [summarizeError, setSummarizeError] = useState("");

  const handleSummarize = async () => {
    if (!notes.trim()) return;
    setSummarizing(true);
    setSummarizeError("");
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSummary(data.summary ?? "");
      setBullets(data.bullets ?? []);
    } catch (err: unknown) {
      setSummarizeError(err instanceof Error ? err.message : "Summarization failed");
    } finally {
      setSummarizing(false);
    }
  };

  return (
    <div className="app-shell">
      {/* ── Top Bar ── */}
      <header className="topbar">
        <div className="topbar-logo">
          <div className="topbar-logo-icon">📚</div>
          <span className="topbar-logo-text">
            Study<span>Hub</span> AI
          </span>
        </div>
        <span className="topbar-badge">Free AI · Vercel Ready</span>
      </header>

      <div className="main">
        {/* ── Sidebar ── */}
        <aside className="sidebar">
          {/* Note Input lives in sidebar */}
          <NoteInput notes={notes} setNotes={setNotes} />

          {/* AI Models info */}
          <div className="sidebar-section">
            <div className="sidebar-section-title">Active AI Models</div>
            <div className="model-tag">
              <span className="model-dot" />
              <span className="model-name">distilbart-cnn</span>
              <span className="model-provider">HuggingFace</span>
            </div>
            <div className="model-tag">
              <span className="model-dot" />
              <span className="model-name">distilbert-squad</span>
              <span className="model-provider">HuggingFace</span>
            </div>
            <div className="model-tag">
              <span className="model-dot" />
              <span className="model-name">llama3-8b-8192</span>
              <span className="model-provider">Groq</span>
            </div>
          </div>

          {/* Kaggle dataset stats */}
          <div className="sidebar-section kaggle-card">
            <div className="sidebar-section-title">📊 Kaggle Dataset</div>
            <div className="stat-row">
              <span className="stat-row-label">Dataset</span>
              <span className="stat-row-value">Campus Placement</span>
            </div>
            <div className="stat-row">
              <span className="stat-row-label">Students</span>
              <span className="stat-row-value">215</span>
            </div>
            <div className="stat-row">
              <span className="stat-row-label">Placement Rate</span>
              <span className="stat-row-value">68.8%</span>
            </div>
            <div className="stat-row">
              <span className="stat-row-label">Sci&Tech Rate</span>
              <span className="stat-row-value">80.9%</span>
            </div>
            <div className="stat-row">
              <span className="stat-row-label">Storage</span>
              <span className="stat-row-value">Supabase</span>
            </div>
          </div>
        </aside>

        {/* ── Main Content ── */}
        <main className="content">
          {/* Tab navigation */}
          <nav className="tab-nav" role="tablist">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>

          {/* Tab panels */}
          {activeTab === "summarize" && (
            <div role="tabpanel" id="panel-summarize">
              {summarizeError && (
                <div className="error-box" style={{ marginBottom: 16 }}>❌ {summarizeError}</div>
              )}
              <SummaryBox
                summary={summary}
                bullets={bullets}
                loading={summarizing}
                onSummarize={handleSummarize}
                hasNotes={notes.trim().length > 20}
              />
            </div>
          )}

          {activeTab === "ask" && (
            <div role="tabpanel" id="panel-ask">
              <AskNotes notes={notes} />
            </div>
          )}

          {activeTab === "flashcards" && (
            <div role="tabpanel" id="panel-flashcards">
              <Flashcards summary={summary} />
            </div>
          )}

          {activeTab === "placement" && (
            <div role="tabpanel" id="panel-placement">
              <PlacementPanel summary={summary} />
            </div>
          )}

          {activeTab === "uploads" && (
            <div role="tabpanel" id="panel-uploads">
              <UploadedFiles />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
