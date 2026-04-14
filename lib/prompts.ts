import type { AnswerMode, Difficulty, QuestionCategory } from './types';

const CANDIDATE_PROFILE = `CANDIDATE PROFILE:
- Experience level: Mid-level professional (3–6 years total experience)
- Industry: General/broadly professional (tech, consulting, finance, operations)
- Role scope: Individual contributor moving toward lead or senior-level responsibilities`;

// ─── Question Generation ──────────────────────────────────────────────────────

const CATEGORY_DESCRIPTIONS: Record<QuestionCategory, string> = {
  behavioral: `behavioral interview questions requiring candidates to describe specific past experiences.
These are evaluated using the STAR framework (Situation, Task, Action, Result).
Phrased as: "Tell me about a time when...", "Describe a situation where...", "Give me an example of..."`,
  case: `open-ended case and scenario questions assessing problem-solving ability, structured thinking, and business judgment.
These don't require specific past experiences — they test analytical reasoning and communication of ideas.
Phrased as: "How would you approach...", "Walk me through how you'd think about...", "What factors would you consider when..."`,
  situational: `situational judgment questions presenting a hypothetical workplace scenario and asking what the candidate would do.
These test values, priorities, and professional judgment.
Phrased as: "What would you do if...", "How would you handle...", "Imagine you are..."`,
};

const DIFFICULTY_DESCRIPTIONS: Record<Difficulty, string> = {
  easy: `entry-level difficulty for a mid-career professional: foundational skills such as communication, meeting deadlines, basic teamwork, handling straightforward feedback, and taking initiative on clear tasks`,
  medium: `appropriate mid-level difficulty: independent judgment, cross-functional collaboration, handling ambiguity, influencing without authority, navigating competing priorities, and delivering results with limited guidance`,
  hard: `challenging for experienced mid-level candidates: strategic thinking under pressure, managing organizational complexity, handling adversarial stakeholders, leading through ambiguity or adversity, and demonstrating senior-level impact`,
};

export function buildQuestionGenerationPrompt(
  category: QuestionCategory,
  difficulty: Difficulty,
  jobDescription: string,
  count: number
): { system: string; user: string } {
  const jobContext = jobDescription.trim()
    ? `\n\nThe candidate has provided this job description to tailor questions to the specific role:\n<job_description>\n${jobDescription.trim()}\n</job_description>\nEnsure all questions are clearly relevant to the responsibilities and skills listed above.`
    : '\n\nGenerate broadly applicable professional questions not tied to one industry, suitable for tech, consulting, finance, and general management roles.';

  const system = `You are an expert behavioral interview coach specializing in mid-level professional hiring.
${CANDIDATE_PROFILE}

Your job is to create precise, realistic interview questions and plausible multiple-choice answer options.

OUTPUT FORMAT: Respond with valid JSON only. No markdown fences, no preamble, no explanation. The response must be parseable by JSON.parse() directly.`;

  const user = `Generate exactly ${count} ${CATEGORY_DESCRIPTIONS[category]}

Difficulty: ${DIFFICULTY_DESCRIPTIONS[difficulty]}${jobContext}

For each question also generate 4 realistic multiple-choice answer options. Options must:
- Be plausible answers a real candidate might give (no obviously wrong trick answers)
- Include one clearly strong answer, one adequate answer, one weak-but-defensible answer, and one poor answer
- Be 1–3 sentences written in first-person as if the candidate is speaking
- NOT be labelled A/B/C/D — just answer text
- Vary meaningfully in quality

Return this exact JSON structure (nothing else):
{
  "questions": [
    {
      "id": "q1",
      "text": "<the interview question>",
      "category": "${category}",
      "difficulty": "${difficulty}",
      "multipleChoiceOptions": ["<option 1>", "<option 2>", "<option 3>", "<option 4>"],
      "multipleChoiceCorrectIndex": <0-3, index of the strongest answer>
    }
  ]
}`;

  return { system, user };
}

// ─── Answer Analysis ──────────────────────────────────────────────────────────

export function buildAnswerAnalysisSystemPrompt(): string {
  return `You are an expert interview coach providing real-time, specific feedback to a mid-level professional practicing for job interviews.
${CANDIDATE_PROFILE}

Your feedback must be:
- Specific and actionable — never generic. Reference what the candidate actually said.
- Calibrated to mid-level expectations (not entry-level lenient, not senior-level harsh)
- Constructive and encouraging in tone even when identifying weaknesses
- Grounded in the candidate's actual words — no assumptions about what they "probably meant"

OUTPUT FORMAT: Respond with valid JSON only. No markdown fences, no preamble.`;
}

export function buildAnswerAnalysisUserPrompt(
  questionText: string,
  questionCategory: QuestionCategory,
  answer: string,
  answerMode: AnswerMode
): string {
  const answerContext =
    answerMode === 'multiple-choice'
      ? 'The candidate selected this pre-written option as their answer:'
      : 'The candidate wrote this freeform response:';

  const starBlock =
    questionCategory === 'behavioral'
      ? `"starEvaluation": {
    "situation": "<1-2 sentences: what context/background the candidate provided, or 'Not addressed'>",
    "task": "<1-2 sentences: what responsibility or challenge was described, or 'Not addressed'>",
    "action": "<2-3 sentences: specific actions taken — the most important STAR element>",
    "result": "<1-2 sentences: outcome described, with metrics if present, or 'Not addressed'>",
    "missing": ["<list any STAR elements that were completely absent or extremely thin>"]
  },`
      : '"starEvaluation": null,';

  return `INTERVIEW QUESTION (${questionCategory}, ${answerMode === 'multiple-choice' ? 'multiple choice' : 'freeform'}):
"${questionText}"

${answerContext}
<candidate_answer>
${answer}
</candidate_answer>

Analyze this answer and return this exact JSON:
{
  "strengths": [
    "<specific strength 1 — 1-2 sentences referencing what the candidate actually said>",
    "<specific strength 2>",
    "<optional 3rd strength if genuinely warranted>"
  ],
  "improvements": [
    "<specific improvement 1 — what was missing or weak, and how to improve it in 1-2 sentences>",
    "<specific improvement 2>",
    "<optional 3rd if warranted>"
  ],
  ${starBlock}
  "score": <integer 1-10>,
  "summary": "<2-3 sentence honest overall assessment a hiring manager would recognize>"
}

SCORING CALIBRATION for mid-level candidates:
- 9-10: Exceptional — immediately advances to next round; strong impact, crisp structure, memorable specifics
- 7-8: Strong — solid answer covering the key competency with some specifics; minor gaps only
- 5-6: Adequate — shows the competency but vaguely; lacks metrics, key STAR elements, or specificity
- 3-4: Weak — misses the core competency or is too generic to differentiate the candidate
- 1-2: Poor — off-topic, demonstrates the opposite competency, or near-empty response`;
}
