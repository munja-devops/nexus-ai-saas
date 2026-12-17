const OpenAI = require('openai');
const Usage = require('../models/Usage');
const User = require('../models/User');

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
let client;
const getClient = () => {
  if (!process.env.OPENAI_API_KEY) return null;
  client = client || new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout: 45000, maxRetries: 1 });
  return client;
};

const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const oneOf = (v, list, fallback) => (list.includes(v) ? v : fallback);
const logUsage = (data) => Usage.create(data).catch((e) => console.error('Usage log failed:', e.message));

/**
 * Shared pipeline: reserve credit atomically -> call OpenAI -> log -> refund on failure.
 * Validation runs BEFORE this, so a bad request never costs a credit.
 */
async function runTool(req, res, { tool, system, prompt, maxTokens, temperature, metadata }) {
  const ai = getClient();
  if (!ai) return res.status(503).json({ error: 'AI service is not configured on the server.' });

  const user = await User.reserveCredit(req.user._id);
  if (!user) return res.status(429).json({ error: 'Daily limit reached. Upgrade to Pro for unlimited access.', creditsLeft: 0 });

  const started = Date.now();
  try {
    const completion = await ai.chat.completions.create({
      model: MODEL,
      messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }],
      max_tokens: maxTokens,
      temperature,
    });
    const result = completion.choices?.[0]?.message?.content?.trim();
    if (!result) throw new Error('Empty response from AI provider');

    logUsage({ user: user._id, tool, tokensUsed: completion.usage?.total_tokens || 0, responseTime: Date.now() - started, status: 'success', metadata });
    res.json({ result, creditsLeft: user.plan === 'free' ? user.credits.daily : null });
  } catch (err) {
    console.error(`[${tool}] AI error:`, err.status, err.message);
    await User.refundCredit(user).catch(() => {});
    logUsage({ user: user._id, tool, responseTime: Date.now() - started, status: 'error', errorMessage: String(err.message).slice(0, 200), metadata });
    const busy = err.status === 429 || err.code === 'insufficient_quota';
    res.status(busy ? 503 : 502).json({ error: busy ? 'The AI provider is busy right now. Please retry shortly.' : 'The AI request failed. Please try again.' });
  }
}

exports.resumeBuilder = (req, res) => {
  const b = req.body || {};
  const jobTitle = clean(b.jobTitle, 100);
  const experience = clean(String(b.experience ?? ''), 30);
  const skills = clean(b.skills, 600);
  const achievements = clean(b.achievements, 1200);
  const education = clean(b.education, 300);
  if (!jobTitle || !experience || !skills) return res.status(400).json({ error: 'Job title, experience and skills are required.' });

  return runTool(req, res, {
    tool: 'resume-builder',
    system: 'You are an expert resume writer. Write ATS-friendly, results-driven resumes in clean plain text with ALL-CAPS section headings and "-" bullets. Never invent employers, degrees, dates or metrics: where a fact is missing, use a [bracketed placeholder] for the user to fill in.',
    prompt: `Write a resume for a ${jobTitle}.\nExperience: ${experience}\nSkills: ${skills}\nEducation: ${education || 'not provided'}\nAchievements: ${achievements || 'not provided'}\n\nSections: PROFESSIONAL SUMMARY (3 sentences), CORE SKILLS, EXPERIENCE (strong action-verb bullets), EDUCATION.`,
    maxTokens: 1100, temperature: 0.6, metadata: { jobTitle },
  });
};

const CONTENT_TYPES = ['blog-post', 'social-media', 'email', 'product-description', 'ad-copy'];
const TONES = ['professional', 'casual', 'persuasive', 'friendly', 'witty'];

exports.contentGenerator = (req, res) => {
  const b = req.body || {};
  const contentType = oneOf(b.contentType, CONTENT_TYPES, null);
  const topic = clean(b.topic, 400);
  const tone = oneOf(b.tone, TONES, 'professional');
  const keywords = clean(b.keywords, 200);
  const wordCount = Math.min(1200, Math.max(50, parseInt(b.wordCount, 10) || 400));
  if (!contentType || !topic) return res.status(400).json({ error: 'A valid content type and a topic are required.' });

  return runTool(req, res, {
    tool: 'content-generator',
    system: 'You are a senior copywriter. Write original, engaging, well-structured copy with a headline. Do not make unverifiable claims or fabricate statistics.',
    prompt: `Write a ${contentType.replace('-', ' ')}.\nTopic: ${topic}\nTone: ${tone}\nTarget length: about ${wordCount} words\nKeywords to weave in naturally: ${keywords || 'none'}`,
    maxTokens: Math.min(2000, wordCount * 2), temperature: 0.8, metadata: { contentType, tone },
  });
};

const TASKS = ['generate', 'debug', 'explain', 'refactor', 'optimize'];

exports.codeAssistant = (req, res) => {
  const b = req.body || {};
  const task = oneOf(b.task, TASKS, null);
  const language = clean(b.language, 30);
  const code = clean(b.code, 6000);
  const description = clean(b.description, 1500);
  if (!task || !language) return res.status(400).json({ error: 'A task and a language are required.' });
  if (task === 'generate' ? !description : !code) {
    return res.status(400).json({ error: task === 'generate' ? 'Describe what the code should do.' : 'Paste the code to work on.' });
  }

  const f = '```';
  const prompts = {
    generate: `Write ${language} code that does the following:\n${description}\n\nReturn the code first, then a short explanation and a usage example.`,
    debug: `Find and fix bugs in this ${language} code.\n${f}${language}\n${code}\n${f}\n${description ? `Context: ${description}\n` : ''}Explain each bug, then give the corrected code.`,
    explain: `Explain this ${language} code step by step for a developer.\n${f}${language}\n${code}\n${f}`,
    refactor: `Refactor this ${language} code for readability and best practices, keeping behaviour identical.\n${f}${language}\n${code}\n${f}\nList the changes you made.`,
    optimize: `Optimize this ${language} code for performance.\n${f}${language}\n${code}\n${f}\nGive the optimized version and note the time/space complexity change.`,
  };

  return runTool(req, res, {
    tool: 'code-assistant',
    system: 'You are a staff-level software engineer. Give correct, idiomatic, production-quality code in fenced blocks with concise explanations. Say so when you are unsure.',
    prompt: prompts[task], maxTokens: 1500, temperature: 0.2, metadata: { task, language },
  });
};

exports.getUsageStats = async (req, res, next) => {
  try {
    const [byTool, recent] = await Promise.all([
      Usage.aggregate([{ $match: { user: req.user._id, status: 'success' } }, { $group: { _id: '$tool', count: { $sum: 1 } } }]),
      Usage.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(8).select('tool status createdAt'),
    ]);
    const counts = { 'resume-builder': 0, 'content-generator': 0, 'code-assistant': 0 };
    byTool.forEach((t) => { counts[t._id] = t.count; });
    res.json({ stats: { total: Object.values(counts).reduce((a, c) => a + c, 0), byTool: counts, recent } });
  } catch (err) { next(err); }
};
