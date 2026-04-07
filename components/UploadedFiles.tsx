"use client";
import { useState, useEffect } from "react";

interface UploadedFile {
  name: string;
  url: string;
  created_at: string;
  size: number;
}

export default function UploadedFiles() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchFiles = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/upload-note");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setFiles(data.files ?? []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load files");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const formatSize = (bytes: number) => {
    if (!bytes) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  const formatDate = (str: string) => {
    if (!str) return "—";
    return new Date(str).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
    });
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">☁ Uploaded Notes</h2>
          <p className="panel-subtitle">Files saved to Supabase Storage — <code>notes</code> bucket</p>
        </div>
        <button className="action-btn" onClick={fetchFiles} disabled={loading}>
          {loading ? <><span className="spinner" /> Loading…</> : "↻ Refresh"}
        </button>
      </div>

      {error && <div className="error-box">❌ {error}</div>}

      {loading && (
        <div className="loading-bar">
          <div className="loading-bar-inner" />
        </div>
      )}

      {!loading && files.length === 0 && !error && (
        <div className="empty-state">
          <div className="empty-icon">📂</div>
          <p>No notes uploaded yet. Use the Upload File button in the Notes tab to get started.</p>
        </div>
      )}

      {files.length > 0 && !loading && (
        <div className="files-list">
          {files.map((f, i) => (
            <div key={i} className="file-item">
              <div className="file-icon">
                {f.name.endsWith(".pdf") ? "📄" : "📝"}
              </div>
              <div className="file-info">
                <div className="file-name">{f.name}</div>
                <div className="file-meta">
                  {formatDate(f.created_at)} · {formatSize(f.size)}
                </div>
              </div>
              <a href={f.url} target="_blank" rel="noreferrer" className="file-action">
                View →
              </a>
            </div>
          ))}
        </div>
      )}

      <div className="supabase-badge">
        <span>Stored in Supabase Storage</span>
        <span className="bucket-tag">notes</span>
      </div>
    </div>
  );
}
