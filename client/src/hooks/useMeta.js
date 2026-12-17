import { useEffect } from 'react';

const setTag = (selector, create, value) => {
  let el = document.head.querySelector(selector);
  if (!el) { el = create(); document.head.appendChild(el); }
  el.setAttribute('content', value);
};

// Per-page <title>, description and robots (private pages are noindex)
export default function useMeta(title, description, { noindex = false } = {}) {
  useEffect(() => {
    document.title = title ? `${title} | NexusAI` : 'NexusAI';
    if (description) {
      setTag('meta[name="description"]', () => Object.assign(document.createElement('meta'), { name: 'description' }), description);
    }
    setTag('meta[name="robots"]', () => Object.assign(document.createElement('meta'), { name: 'robots' }), noindex ? 'noindex, nofollow' : 'index, follow');
  }, [title, description, noindex]);
}
