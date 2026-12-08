# LinguaPrep
Infinite, AI-generated language practice (any language). Frontend in `public/`, backend in `api/` (Vercel serverless).

## Deploy
1. Push this folder to GitHub.
2. Vercel: Add New > Project > import repo (no build settings needed).
3. Settings > Environment Variables: `ANTHROPIC_API_KEY` (required), `MODEL` (optional, default `claude-haiku-5-5`).
4. Deploy. Never put the key in frontend code.

Local test: `npx vercel dev` with a `.env` file containing the key.
