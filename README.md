# LinguaPrep
Infinite, AI-generated language practice (any language). Frontend in `public/`, backend in `api/` (Vercel serverless).

## Deploy
1. Push this folder to GitHub.
2. Vercel: Add New > Project > import repo (no build settings needed).
3. Settings > Environment Variables:
   - `GEMINI_API_KEY` (free key from aistudio.google.com/app/apikey), or `ANTHROPIC_API_KEY`
   - `MODEL` (optional, default `gemini-2.5-flash`)
4. Redeploy after adding variables. Never put keys in code or in GitHub.

Local test: `npx vercel dev` with a `.env` file (already git-ignored) containing the key.
