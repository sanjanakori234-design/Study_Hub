import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudyHub AI — Smart Study Assistant for Students",
  description:
    "AI-powered study assistant with note summarization, Q&A from notes, flashcard generation, and data-backed placement suggestions using real Kaggle campus recruitment data.",
  keywords: ["study assistant", "AI notes", "flashcards", "placement tips", "student tools", "HuggingFace", "Groq"],
  openGraph: {
    title: "StudyHub AI",
    description: "Summarize notes, ask questions, generate flashcards & get placement tips — all AI-powered.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
