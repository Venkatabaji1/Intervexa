import config from '../config/env.js';
import { retrieveRelevantContext } from './ragService.js';

const GEMINI_MODELS = Array.from(
  new Set([
    process.env.GEMINI_MODEL || 'gemini-flash-lite-latest',
    'gemini-flash-lite-latest',
    'gemini-3.8-flash',
    'gemini-flash-latest',
  ])
);

function hasValidGeminiKey() {
  const key = config.geminiApiKey || '';
  return Boolean(key && !key.includes('your_gemini_api_key'));
}

async function callGeminiApi(prompt, { expectJson = false } = {}) {
  if (!hasValidGeminiKey()) {
    const err = new Error('AI service is unavailable: GEMINI_API_KEY is not configured.');
    err.status = 503;
    throw err;
  }

  const generationConfig = {
    temperature: 0.7,
    maxOutputTokens: 2048,
  };
  if (expectJson) {
    generationConfig.responseMimeType = 'application/json';
  }

  const payload = JSON.stringify({
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig,
  });

  let lastErr;
  for (const model of GEMINI_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.geminiApiKey}`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        signal: AbortSignal.timeout(20000),
      });

      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
          const err = new Error('AI service returned an empty response.');
          err.status = 502;
          throw err;
        }
        return text;
      }

      const errText = await response.text();
      lastErr = new Error(`AI service unavailable (${model} HTTP ${response.status}): ${errText.slice(0, 200)}`);
      lastErr.status = response.status === 429 || response.status >= 500 ? 503 : response.status;

      // Try next available Gemini model on 404, 429 (quota), or 503 (high demand)
      if ([404, 429, 503].includes(response.status)) {
        continue;
      }
      throw lastErr;
    } catch (err) {
      if (err.name === 'TimeoutError' || err.name === 'AbortError') {
        lastErr = new Error(`AI service timed out waiting for ${model}.`);
        lastErr.status = 504;
        continue;
      }
      lastErr = err;
      if (err.status && ![404, 429, 503, 504].includes(err.status)) {
        throw err;
      }
    }
  }
  throw lastErr;
}

function extractJsonFromText(text) {
  const clean = String(text || '').trim();
  try {
    return JSON.parse(clean);
  } catch {
    // Strip markdown fences if present
  }

  const jsonMatch = clean.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[1].trim());
    } catch {
      // Continue
    }
  }

  const arrayMatch = clean.match(/(\[[\s\S]*\])/);
  if (arrayMatch) {
    try {
      return JSON.parse(arrayMatch[1]);
    } catch {
      // Continue
    }
  }

  const objMatch = clean.match(/(\{[\s\S]*\})/);
  if (objMatch) {
    try {
      return JSON.parse(objMatch[1]);
    } catch {
      // Continue
    }
  }

  throw new Error('Could not parse valid JSON from LLM response.');
}

function formatRagContext(chunks = []) {
  if (!chunks.length) return 'No additional retrieved knowledge chunks.';
  return chunks
    .map((c, idx) => `[Source ${idx + 1}: ${c.title} (${c.source_type}, relevance=${c.score})]\n${c.content}`)
    .join('\n\n');
}

// ---------------------------------------------------------------------------
// 1. RAG-Grounded Mock Interview Question Generation
// ---------------------------------------------------------------------------
export async function generateInterviewQuestions({
  jobRole = 'Full-Stack Developer',
  experienceLevel = 'Mid-Level',
  interviewType = 'Technical',
  numQuestions = 5,
  difficulty = 'Intermediate',
  userId = null,
}) {
  const ragChunks = await retrieveRelevantContext(
    `${jobRole} ${interviewType} ${difficulty} ${experienceLevel} interview questions`,
    { userId, topK: 4 }
  );

  const prompt = `You are an expert senior technical interviewer.
Generate exactly ${numQuestions} high-quality ${interviewType} interview questions for a ${experienceLevel} "${jobRole}" candidate at "${difficulty}" difficulty.

Use the following Retrieved Knowledge Base & Candidate Context (RAG) to ground the questions in real concepts and the candidate's background where relevant:
${formatRagContext(ragChunks)}

Return ONLY a valid JSON array of objects, with no extra markdown or commentary. Each object must have:
- "id": integer (1 to ${numQuestions})
- "question": string (clear, realistic interview question)
- "topic": string (e.g., "Python", "React.js", "MongoDB", "API Design", "Behavioral")
- "difficulty": "${difficulty}"
- "expected_key_points": array of 3 concise key concepts expected in a strong answer`;

  const raw = await callGeminiApi(prompt, { expectJson: true });
  const parsed = extractJsonFromText(raw);
  if (Array.isArray(parsed) && parsed.length > 0) {
    return parsed.slice(0, numQuestions);
  }
  throw new Error('Invalid questions array returned by LLM.');
}

// ---------------------------------------------------------------------------
// 2. RAG-Grounded Answer Evaluation
// ---------------------------------------------------------------------------
export async function evaluateInterviewAnswer({
  question,
  submittedAnswer,
  jobRole = 'Developer',
  experienceLevel = 'Mid-Level',
  userId = null,
}) {
  const ragChunks = await retrieveRelevantContext(`${question} ${jobRole}`, {
    userId,
    topK: 3,
    sourceTypes: ['knowledge_base', 'question_bank'],
  });

  const prompt = `You are a fair, encouraging senior engineering interviewer evaluating a ${experienceLevel} ${jobRole} candidate.

Question: "${question}"
Candidate Answer: "${submittedAnswer}"

Retrieved Reference Material (RAG):
${formatRagContext(ragChunks)}

Evaluate the answer on technical correctness, completeness, relevance, clarity, and communication quality.
Return ONLY valid JSON with these exact keys:
{
  "score": <number between 0.0 and 10.0>,
  "correct_points": [<string>, ...],
  "missing_concepts": [<string>, ...],
  "incorrect_information": [<string>, ...],
  "suggestions": [<string>, ...],
  "sample_answer": "<concise model answer>"
}`;

  const raw = await callGeminiApi(prompt, { expectJson: true });
  const parsed = extractJsonFromText(raw);
  if (parsed && typeof parsed.score !== 'undefined') {
    parsed.score = Math.max(0, Math.min(10, Math.round(Number(parsed.score) * 10) / 10));
    return parsed;
  }
  throw new Error('Invalid evaluation JSON returned by LLM.');
}

// ---------------------------------------------------------------------------
// 3. Final Mock Interview Report
// ---------------------------------------------------------------------------
export function generateFinalReport(jobRole, experienceLevel, answers = []) {
  if (!answers.length) {
    return {
      overall_score: 0,
      average_score: 0,
      total_questions: 0,
      strong_areas: [],
      weak_areas: [],
      summary: 'No answers were submitted during this interview session.',
      suggestions: ['Attempt practice questions to build initial interview metrics.'],
    };
  }

  const scores = answers.map((a) => Number(a.score || 0));
  const avgScore = Math.round((scores.reduce((s, v) => s + v, 0) / scores.length) * 10) / 10;

  const strongAreas = [];
  const weakAreas = [];
  for (const a of answers) {
    const label = `${a.topic || String(a.question || 'Question').slice(0, 30)} (${a.score}/10)`;
    if (Number(a.score) >= 7.0) strongAreas.push(label);
    else weakAreas.push(label);
  }

  return {
    overall_score: avgScore,
    average_score: avgScore,
    total_questions: answers.length,
    strong_areas: strongAreas.slice(0, 4),
    weak_areas: weakAreas.slice(0, 4),
    summary: `Completed mock interview for ${jobRole} (${experienceLevel}). Scored ${avgScore}/10 across ${answers.length} questions.`,
    suggestions: [
      'Review missing concepts highlighted in your individual question feedback.',
      'Structure behavioral answers using the STAR method (Situation, Task, Action, Result).',
      'Articulate technical trade-offs and edge cases before finalizing your answer.',
    ],
  };
}

// ---------------------------------------------------------------------------
// 4. RAG-Grounded Resume Analysis (with optional Job Description matching)
// ---------------------------------------------------------------------------
export async function analyzeResumeContent(
  extractedText,
  targetRole = 'Full-Stack Developer',
  userId = null,
  jobDescription = ''
) {
  const cleanJd = String(jobDescription || '').trim().slice(0, 5000);
  const ragQuery = cleanJd
    ? `${targetRole} ${cleanJd.slice(0, 300)} required skills resume expectations`
    : `${targetRole} required skills resume expectations`;

  const ragChunks = await retrieveRelevantContext(ragQuery, {
    userId,
    topK: 3,
    sourceTypes: ['knowledge_base'],
  });

  const jdSection = cleanJd
    ? `\nCandidate's Target Job Description:\n"""\n${cleanJd}\n"""\nCompare the resume directly against this specific Job Description as well as the "${targetRole}" role.\n`
    : '';

  const prompt = `You are an expert technical recruiter and career coach.
Analyze the following resume specifically for the target job role: "${targetRole}".
${jdSection}
Role Expectations Context (RAG):
${formatRagContext(ragChunks)}

Resume Content:
"""
${String(extractedText || '').slice(0, 4500)}
"""

Return ONLY valid JSON with these exact keys:
{
  "candidate_name": "<string>",
  "professional_summary": "<2-3 sentence summary>",
  "jd_match_summary": "<2-3 sentence alignment summary against the provided Job Description, or empty string if no JD was provided>",
  "matched_jd_requirements": [<string of skills/requirements from the JD clearly demonstrated in the resume, or empty array if no JD>],
  "extracted_skills": {
    "programming_languages": [<string>],
    "frameworks_and_technologies": [<string>],
    "databases": [<string>],
    "tools_and_platforms": [<string>]
  },
  "projects": [
    { "name": "<string>", "tech_stack": [<string>], "description": "<string>" }
  ],
  "experience": "<summary of work/internship/project experience>",
  "strengths": [<string>],
  "missing_or_underrepresented_skills": [<string of skills/keywords missing relative to the JD/role>],
  "improvement_suggestions": [<string of concrete tailoring edits>],
  "recommended_interview_topics": [<string>],
  "disclaimer": "AI feedback provides constructive guidance and does not guarantee ATS scores or job selection."
}`;

  const raw = await callGeminiApi(prompt, { expectJson: true });
  const parsed = extractJsonFromText(raw);
  if (parsed && parsed.extracted_skills) {
    return parsed;
  }
  throw new Error('Invalid resume analysis JSON returned by LLM.');
}

// ---------------------------------------------------------------------------
// 5. RAG-Powered Conversational AI Interview Assistant
// ---------------------------------------------------------------------------
export async function chatWithAssistant({ userMessage, history = [], candidateContext = {} }) {
  const role = candidateContext.target_role || 'Software Engineer';
  const name = candidateContext.name || 'Candidate';
  const weakAreas = candidateContext.weak_areas || [];
  const avgScore = candidateContext.avg_score ?? null;
  const userId = candidateContext.user_id || null;

  // Retrieve relevant chunks from Knowledge Base, Question Bank, and Candidate's Resume
  const ragChunks = await retrieveRelevantContext(`${userMessage} ${role}`, {
    userId,
    topK: 4,
  });

  let contextStr = `Candidate: ${name}, Target Role: ${role}`;
  if (avgScore !== null) contextStr += `, Average Mock Score: ${avgScore}/10`;
  if (weakAreas.length > 0) contextStr += `, Identified Study Gaps: ${weakAreas.slice(0, 3).join(', ')}`;

  const historyText = (Array.isArray(history) ? history.slice(-6) : [])
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content || ''}`)
    .join('\n');

  const prompt = `You are the Intervexa AI Interview Assistant & Career Coach.
Tone: Encouraging, concise, practical, technical, and interview-oriented.
Formatting: Use markdown (bullet points, bold highlights, clean code blocks).

Candidate Profile:
${contextStr}

Retrieved Context via RAG (Interview Knowledge Base, Question Bank & Candidate Resume):
${formatRagContext(ragChunks)}

Conversation History:
${historyText}

User's Latest Message:
"${userMessage}"

Instructions:
1. Ground your answer in the Retrieved Context above when relevant (including the candidate's own resume projects/skills if retrieved).
2. If explaining a technical concept, explain the 'why', give a concise code snippet, and note what interviewers look for.
3. At the very end of your response, include 2 or 3 short follow-up questions in a JSON block:
\`\`\`json
{
  "suggested_followups": [
    "Follow-up 1",
    "Follow-up 2"
  ]
}
\`\`\``;

  const sources = ragChunks.map((c) => ({
    title: c.title,
    source_type: c.source_type,
    topic: c.topic,
    score: c.score,
  }));

  const raw = await callGeminiApi(prompt);
  let suggestedFollowups = [];
  let cleanedReply = raw;

  const jsonMatch = raw.match(/```json\s*(\{[\s\S]*?\})\s*```/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[1]);
      suggestedFollowups = parsed.suggested_followups || [];
      cleanedReply = raw.slice(0, jsonMatch.index).trim();
    } catch {
      // Ignore parse error
    }
  }

  return {
    reply: cleanedReply,
    suggested_followups: suggestedFollowups.slice(0, 3),
    rag_sources: sources,
  };
}
