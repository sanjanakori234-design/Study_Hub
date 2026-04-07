import { DomainStats } from "@/lib/placement-lookup";

export function buildPlacementPrompt(topic: string, stats: DomainStats): string {
  return `
You are a career advisor helping a college student understand the placement relevance of their study topic.

Topic: ${topic}
Domain: ${stats.domain} (Engineering / Computer Science)

Real campus placement data for this domain (from a verified dataset of ${stats.total} students):
- Overall placement rate: ${stats.rate}%
- Placed students count: ${stats.placed} out of ${stats.total}
- Average UG degree % of placed students: ${stats.avgDegreeP}%
- Students WITH work experience who got placed: ${stats.workexWithRate}%
- Students WITHOUT work experience who got placed: ${stats.workexWithoutRate}%
- Average salary offered to placed students: ₹${stats.avgSalary}

Write exactly 5 concise, practical lines:
1. Why is "${topic}" important for campus placements?
2. What academic score or profile should the student aim for, based on the data?
3. What specific sub-topics or skills within "${topic}" come up most in technical interviews?
4. How does work experience affect placement chances for this domain?
5. One concrete action the student should take this week to improve their placement readiness.

Be specific, data-backed, and direct. No fluff.
  `.trim();
}

export function buildFlashcardPrompt(summary: string): string {
  return `
You are a study assistant generating flashcards for a student.

Based on this summary:
"""
${summary.slice(0, 1500)}
"""

Generate exactly 5 flashcard question-answer pairs. Return ONLY a valid JSON array in this exact format, no other text:
[
  { "question": "...", "answer": "..." },
  { "question": "...", "answer": "..." },
  { "question": "...", "answer": "..." },
  { "question": "...", "answer": "..." },
  { "question": "...", "answer": "..." }
]

Rules:
- Questions should test understanding, not just recall
- Answers should be 1-2 sentences max
- Cover different aspects of the summary
  `.trim();
}

export function buildBulletsPrompt(summary: string): string {
  return `
Extract exactly 5 key takeaways from this text as a JSON array of strings. 
Return ONLY the JSON array, no other text.

Text:
"""
${summary.slice(0, 2000)}
"""

Format:
["takeaway 1", "takeaway 2", "takeaway 3", "takeaway 4", "takeaway 5"]
  `.trim();
}
