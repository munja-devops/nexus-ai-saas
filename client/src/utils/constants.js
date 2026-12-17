export const FREE_LIMIT = Number(process.env.REACT_APP_FREE_DAILY_LIMIT) || 5;

// Fallback shown if the API is unreachable (the server is the source of truth)
export const FALLBACK_PLANS = [
  { id: 'free', name: 'Free', price: 0, features: [`${FREE_LIMIT} AI requests per day`, 'All 3 AI tools', 'Community support'] },
  { id: 'pro', name: 'Pro', price: 500, features: ['Unlimited requests', 'All 3 AI tools', 'Priority support', 'Request history'] },
  { id: 'premium', name: 'Premium', price: 2000, features: ['Everything in Pro', 'Highest priority queue', 'Early access to new tools', 'Dedicated support'] },
];

export const TOOLS = [
  { id: 'resume', path: '/app/resume-builder', icon: 'file', name: 'Resume Builder', blurb: 'ATS-friendly resumes from a few facts about you. Missing details become clear placeholders, never invented.' },
  { id: 'content', path: '/app/content-generator', icon: 'pen', name: 'Content Generator', blurb: 'Blog posts, emails, ad copy and social posts in the tone you choose, with your keywords worked in.' },
  { id: 'code', path: '/app/code-assistant', icon: 'code', name: 'Code Assistant', blurb: 'Generate, debug, explain, refactor and optimize code in any language.' },
];
