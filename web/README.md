# Retail Impact Simulator — Web UI

Next.js front end for the multi-agent retail analysis pipeline. Deploy this folder to **Vercel**. The **FastAPI** service in `../api` must run separately (local or **Google Cloud Run**) because agent runs take several minutes and need Python + secrets.

## Local development

### 1. API (terminal 1)

```bash
cd api
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
pip install -r ../client/requirements.txt
copy .env.example .env   # add OPENAI_API_KEY, MCP_URL
uvicorn main:app --reload --port 8080
```

### 2. Web (terminal 2)

```bash
cd web
npm install
copy .env.example .env.local
# NEXT_PUBLIC_ANALYSIS_API_URL=http://localhost:8080
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel: **Add project** → import `Retail-Impact-Simulator`.
3. Set **Root Directory** to `web`.
4. Environment variable: `NEXT_PUBLIC_ANALYSIS_API_URL` = your Cloud Run API URL (e.g. `https://retail-analysis-api-xxxxx.run.app`).
5. Deploy.

## Deploy API to Cloud Run

From the **repository root** (not `api/`):

```bash
gcloud builds submit --tag gcr.io/YOUR_PROJECT/retail-analysis-api -f api/Dockerfile .
gcloud run deploy retail-analysis-api \
  --image gcr.io/YOUR_PROJECT/retail-analysis-api \
  --region us-west1 \
  --allow-unauthenticated \
  --timeout 900 \
  --memory 2Gi \
  --set-env-vars "OPENAI_API_KEY=...,MCP_URL=https://your-mcp.run.app,CORS_ORIGINS=https://your-app.vercel.app"
```

Set `CORS_ORIGINS` to your Vercel URL (comma-separated if you have preview domains).

After deploy, set the Vercel env var to the new Cloud Run URL and redeploy the web app.
