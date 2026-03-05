/**
 * services/aiService.js
 * Uses Groq API (free tier — 14,400 requests/day, no credit card needed)
 * Get your free key at: https://console.groq.com/keys
 */

const Groq = require('groq-sdk');

let client = null;

function getClient() {
  if (!client) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY is not set in your .env file. Get a free key at https://console.groq.com/keys');
    }
    client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return client;
}

async function ask(prompt, maxTokens = 800) {
  const response = await getClient().chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    max_tokens: maxTokens
  });
  return response.choices[0].message.content.trim();
}

// ─── 1. Full Entry Analysis ───────────────────────────────────────────────────
async function analyzeEntry(entry) {
  const prompt = `You are an empathetic personal journal analyst. Analyze this diary entry and return ONLY valid JSON — no markdown, no backticks, no explanation outside the JSON.

Entry Title: "${entry.title}"
Entry Body: "${entry.body}"
User's reported mood: ${entry.mood}
Date: ${new Date(entry.createdAt || Date.now()).toDateString()}

Return this exact JSON structure:
{
  "sentiment": "positive|negative|neutral|mixed",
  "sentimentScore": <number from -1.0 to 1.0>,
  "emotions": [
    { "label": "joy", "score": 0.85 },
    { "label": "anxiety", "score": 0.3 }
  ],
  "themes": ["work stress", "family", "self-growth"],
  "keyInsights": [
    "You seem to be processing a major transition",
    "There is a recurring pattern of self-doubt followed by resilience"
  ],
  "suggestion": "A single warm actionable suggestion for tomorrow based on what they wrote",
  "affirmation": "A personalized heartfelt affirmation based on this specific entry",
  "energyLevel": "low|medium|high",
  "writingTone": "reflective|venting|celebratory|anxious|hopeful|nostalgic"
}`;

  const text = await ask(prompt, 600);
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

// ─── 2. Weekly Narrative Summary ─────────────────────────────────────────────
async function generateWeeklySummary(entries) {
  const entrySummaries = entries.map((e, i) =>
    `Day ${i + 1} (${new Date(e.createdAt).toDateString()}) — Mood: ${e.mood}\n"${e.body.slice(0, 300)}"`
  ).join('\n\n');

  const prompt = `You are a thoughtful journal companion. Here are someone's diary entries from the past week:

${entrySummaries}

Write a warm personal 3-paragraph weekly reflection (150-200 words total) that:
1. Summarizes the emotional journey of the week
2. Highlights a pattern or theme you noticed
3. Ends with an encouraging forward-looking note for the week ahead

Write in second person ("you"), be specific and genuinely warm. Return plain text only, no markdown.`;

  return await ask(prompt, 400);
}

// ─── 3. Writing Prompt Generator ─────────────────────────────────────────────
async function generateWritingPrompt(recentMoods, recentTags) {
  const prompt = `You are a creative journal coach. Based on this person's recent journal data:
- Recent moods: ${recentMoods.join(', ')}
- Topics they write about: ${recentTags.join(', ')}

Generate 3 unique thoughtful personalized writing prompts for today's journal entry.
Return ONLY a valid JSON array, no markdown, no backticks, no extra text:
[
  { "prompt": "...", "category": "reflection|gratitude|creativity|growth|relationships" },
  { "prompt": "...", "category": "..." },
  { "prompt": "...", "category": "..." }
]`;

  const text = await ask(prompt, 300);
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

// ─── 4. Follow-Up Question ────────────────────────────────────────────────────
async function generateFollowUpQuestion(partialText) {
  const prompt = `Someone is writing in their journal and has written this so far:
"${partialText.slice(0, 500)}"

Ask ONE deep empathetic follow-up question (max 20 words) that gently invites them to explore further. Return ONLY the question, nothing else.`;

  return await ask(prompt, 60);
}

// ─── 5. Mood Pattern Insight ──────────────────────────────────────────────────
async function generateMoodInsight(moodData) {
  const prompt = `Based on this mood data from someone's journal over the past month:
${JSON.stringify(moodData)}

Write a short (2-3 sentences) warm insightful observation about their emotional patterns. Be specific not generic. Return plain text only.`;

  return await ask(prompt, 150);
}

// ─── 6. Image Caption Generator ──────────────────────────────────────────────
// Groq doesn't support vision yet — return a friendly fallback
async function generateImageCaption(imageUrl) {
  return 'A moment worth remembering ✦';
}

module.exports = {
  analyzeEntry,
  generateWeeklySummary,
  generateWritingPrompt,
  generateFollowUpQuestion,
  generateMoodInsight,
  generateImageCaption
};