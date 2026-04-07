"use client";
import { useState, useRef } from "react";

const SAMPLE_NOTE = `Database Management Systems (DBMS) is a software system that manages databases. It allows users to create, read, update, and delete data efficiently.

Key concepts:
- Data Models: Relational, hierarchical, network, and object-oriented models
- Normalization: Process of organizing data to reduce redundancy (1NF, 2NF, 3NF, BCNF)
- SQL: Structured Query Language for querying databases (SELECT, INSERT, UPDATE, DELETE)
- Transactions: ACID properties — Atomicity, Consistency, Isolation, Durability
- Indexing: B-trees and hash indexes for faster data retrieval
- Keys: Primary key, Foreign key, Candidate key, Composite key
- ER Diagrams: Entity-Relationship diagrams for database design
- Joins: INNER, LEFT, RIGHT, FULL OUTER joins to combine tables
- Views: Virtual tables created from SQL queries
- Stored Procedures: Precompiled SQL code stored in the database`;

interface NoteInputProps {
  notes: string;
  setNotes: (v: string) => void;
}

export default function NoteInput({ notes, setNotes }: NoteInputProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");
  const [uploadedUrl, setUploadedUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload-note", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.extractedText) setNotes(data.extractedText);
      setUploadedUrl(data.url);
      setUploadMsg(`✅ Uploaded: ${file.name}`);
    } catch (err: unknown) {
      setUploadMsg(`❌ ${err instanceof Error ? err.message : "Upload failed"}`);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="note-input-wrapper">
      <div className="note-header">
        <div>
          <h2 className="note-title">📝 Your Study Notes</h2>
          <p className="note-subtitle">Paste your notes or upload a .txt / .pdf file</p>
        </div>
        <div className="upload-area">
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.pdf"
            onChange={handleFile}
            style={{ display: "none" }}
            id="file-upload"
          />
          <label htmlFor="file-upload" className={`upload-btn ${uploading ? "uploading" : ""}`}>
            {uploading ? (
              <span className="btn-inner"><span className="spinner" />Uploading…</span>
            ) : (
              <span className="btn-inner">☁ Upload File</span>
            )}
          </label>
        </div>
      </div>

      {uploadMsg && (
        <div className={`upload-msg ${uploadMsg.startsWith("✅") ? "success" : "error"}`}>
          {uploadMsg}
          {uploadedUrl && (
            <a href={uploadedUrl} target="_blank" rel="noreferrer" className="view-link">
              View in Supabase →
            </a>
          )}
        </div>
      )}

      <textarea
        className="note-textarea"
        placeholder="Paste your study notes here…"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        spellCheck={false}
      />

      <div className="note-footer">
        <span className="char-count">{notes.length.toLocaleString()} chars</span>
        <button
          className="sample-btn"
          onClick={() => setNotes(SAMPLE_NOTE)}
        >
          Load Sample (DBMS)
        </button>
        {notes && (
          <button className="clear-btn" onClick={() => setNotes("")}>
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
