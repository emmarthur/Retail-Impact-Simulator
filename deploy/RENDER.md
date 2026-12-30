# Host without Google Cloud (works when your PC is off)

Your **portfolio** stays up because it runs on **Vercel**. This project uses the same pattern:

| Part | Host | Cost (typical) |
|------|------|----------------|
| **Website** (`web/`) | [Vercel](https://vercel.com) | Free hobby tier |
| **Analysis API** (`api/` + `server/` MCP) | [Render](https://render.com) Docker | **Starter ~$7/mo** (needed for long agent runs) |
| **OpenAI** | OpenAI billing | Per simulation |

GitHub only stores code. It does not run the API.

## Why not only Vercel?

Vercel cannot run your Python CrewAI job (multi-minute runtime, secrets, MCP tools). You need one small always-on **backend** service. Render replaces Cloud Run here.

**Without GCP:** BigQuery tools return a clear error; agents still use FRED, Alpha Vantage, REST Countries, and Fake Store if you set API keys.

## 1. Push code to GitHub

Commit and push `Retail-Impact-Simulator` to `emmarthur/Retail-Impact-Simulator`.

## 2. Deploy the backend on Render

1. [dashboard.render.com](https://dashboard.render.com) → **New** → **Blueprint** (or **Web Service** → Docker).
2. Connect the GitHub repo.
3. If using **Blueprint**, Render reads `render.yaml`.
4. If manual: **Environment** = Docker, **Dockerfile** = `Dockerfile.allinone`.
5. **Plan:** choose **Starter** (or higher). Free tier times out on long requests; simulations need several minutes.
6. Set **environment variables** (Secrets):
   - `OPENAI_API_KEY` (required)
   - `CORS_ORIGINS` = your Vercel URL, e.g. `https://retail-impact-simulator.vercel.app`
   - `FRED_API_KEY` / `ALPHA_VANTAGE_API_KEY` if you have them (optional but improves reports)
7. Deploy. Copy the service URL, e.g. `https://retail-impact-api.onrender.com`.

Health check: open `https://YOUR-SERVICE.onrender.com/health`.

## 3. Connect your portfolio (recommended — one seamless link)

The **my-website** repo includes an in-site demo at  
`/career/projects/retail-impact-simulator` (same domain as your portfolio).

1. Deploy **my-website** on Vercel (you likely already have this).
2. Vercel → **Settings → Environment Variables** (Production):
   - `RETAIL_ANALYSIS_API_URL` = `https://YOUR-SERVICE.onrender.com` (no trailing slash)
3. Redeploy the portfolio.

Visitors: **Career → Projects → Try live simulation** — no separate simulator URL required.

## 4. Update CORS on Render

Set `CORS_ORIGINS` to your portfolio URL, e.g.  
`https://my-website-phi-three-59.vercel.app`  
(comma-separated if you add preview domains). Redeploy the API.

## Optional: standalone simulator UI

Repo folder `web/` can still be deployed as its own Vercel project with  
`NEXT_PUBLIC_ANALYSIS_API_URL` pointing at the same Render API.

## Cold starts

On Render Starter, the service stays up; first request after idle may be slow. The UI already warns users that analysis can take 5–15 minutes.

## Alternatives to Render

Same idea: **Railway**, **Fly.io**, or a small **VPS** running `Dockerfile.allinone`. Avoid relying on your laptop or expired GCP credits.
