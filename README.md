# NexusAI: AI tools SaaS (React + Express + MongoDB)

Three AI tools (Resume Builder, Content Generator, Code Assistant) behind JWT auth, a freemium credit system, Razorpay payments and an admin panel.

```
nexusai/
├── render.yaml                 # Render blueprint for the API
├── netlify.toml                # Netlify build (base: client) + SPA redirect + headers
├── client/                     # React 18 + Tailwind (CRA)
│   ├── public/                 # index.html (SEO, JSON-LD), robots.txt, sitemap.xml
│   └── src/
│       ├── components/         # DashboardLayout, ToolShell, PricingCards, RouteGuards ...
│       ├── context/            # AuthContext, ThemeContext (dark/light)
│       ├── hooks/              # useTool, usePlans, useMeta (per-page SEO)
│       ├── pages/              # Landing, Login, Signup, Dashboard, 3 tools, Pricing, Profile, Admin
│       └── utils/              # api.js (axios + interceptors), constants.js
└── server/
    ├── server.js               # helmet, CORS allow-list, rate limits, error handler
    ├── config/                 # db.js, plans.js (prices + free limit)
    ├── models/                 # User (credits, plan), Usage
    ├── middleware/             # auth.js (JWT, admin), validate.js
    ├── controllers/            # auth, tools (OpenAI), admin
    ├── routes/                 # auth, tools, admin, subscription (Razorpay)
    └── scripts/createAdmin.js
```

## 1. Run locally

Prerequisites: Node 18+, a MongoDB URI (free [Atlas](https://www.mongodb.com/atlas) cluster works), an OpenAI API key.

```bash
# API
cd server
cp .env.example .env          # fill MONGO_URI, JWT_SECRET, OPENAI_API_KEY
npm install
npm run dev                   # http://localhost:5000/api/health

# Frontend (new terminal)
cd client
cp .env.example .env
npm install
npm start                     # http://localhost:3000
```

Generate a JWT secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

**Create an admin:** sign up normally, then run
`ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='YourPass123' npm run create-admin` (in `server/`). An existing account with that email is promoted.

Razorpay keys are optional for development. Without them, `/subscription/create-order` returns a clear "not configured" message and everything else works. Use `rzp_test_` keys to test checkout.

## 2. Deploy the backend (Render)

1. Push this repo to GitHub.
2. Render → **New → Blueprint** → select the repo (uses `render.yaml`), or create a Web Service manually with root directory `server`, build `npm install`, start `npm start`.
3. Set env vars: `MONGO_URI`, `OPENAI_API_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `CLIENT_URL` = your Netlify URL (no trailing slash). `JWT_SECRET` is auto-generated.
4. In MongoDB Atlas → Network Access, allow Render's outbound IPs (or `0.0.0.0/0` while testing).
5. Check `https://<your-api>.onrender.com/api/health`.

**Railway alternative:** New Project → Deploy from GitHub → set root directory `server` → add the same variables → generate a domain. Start command is `npm start`.

Render's free tier sleeps after inactivity, so the first request can take ~30-60s. Use a paid instance for production.

## 3. Deploy the frontend (Netlify)

1. Netlify → **Add new site → Import from Git** → pick the repo. `netlify.toml` already sets base `client`, build `npm run build`, publish `build`, and the SPA redirect.
2. Site settings → Environment variables:
   - `REACT_APP_API_URL` = `https://<your-api>.onrender.com/api`
   - `REACT_APP_SITE_URL` = `https://<your-site>.netlify.app`
   - `REACT_APP_FREE_DAILY_LIMIT` = `5` (match the server's `FREE_DAILY_LIMIT`)
3. Deploy, then go back to Render and set `CLIENT_URL` to the final Netlify URL (CORS will block requests otherwise).
4. Replace `YOUR-SITE.netlify.app` in `client/public/sitemap.xml` with your domain.

## 4. Pre-launch checklist

- [ ] Replace the sample testimonials in `client/src/pages/Landing.js` with real quotes (or delete the section).
- [ ] Switch Razorpay to live keys and test one real ₹ payment.
- [ ] Set a monthly spend cap in your OpenAI dashboard.
- [ ] Add Privacy Policy and Terms pages (you store emails and take payments).
- [ ] Add a password-reset flow (needs an email provider such as Resend or SES; not included).

## How the key mechanics work

- **Freemium:** free users get `FREE_DAILY_LIMIT` requests per UTC day. A credit is reserved with an atomic Mongo update *before* the OpenAI call (so parallel requests can't overspend) and refunded if the call fails. Paid plans skip the daily limit.
- **Payments:** the server creates the Razorpay order (amount fixed server-side), the client opens checkout, and `/verify-payment` checks the HMAC signature, then re-fetches the order from Razorpay to confirm it belongs to that user and plan. Each payment grants 30 days.
- **Plan expiry:** checked on login, `/auth/me` and every AI request; lapsed paid users drop to Free automatically.
- **Privacy:** user prompts and AI outputs are not stored, only tool name, token count, timing and status.

## Known limitations (read before charging customers)

1. **Not auto-renewing.** Payments are one-off 30-day purchases. For true subscriptions, use Razorpay's Subscriptions API plus webhooks (`subscription.charged`, `subscription.cancelled`).
2. **JWT lives in localStorage**, which an XSS bug could read. The app renders AI output as plain text (not HTML), which removes the main XSS route. For higher assurance, move the token to an httpOnly cookie (needs CSRF protection).
3. **No automated tests or live-service run.** Validators, routing and the frontend build were checked locally. The OpenAI, Razorpay and MongoDB flows were not run end-to-end here, so test them with your own keys before launch.
4. **SEO:** this is a client-rendered SPA. Per-page titles and meta are set in JS, and the HTML shell carries the base tags and JSON-LD. For serious organic traffic, prerender the landing page or move it to Next.js.
