# Web application architecture

| Layer | Tech | Host (no GCP required) |
|-------|------|-------------------------|
| UI | Next.js 14 (`web/`) | **Vercel** |
| Analysis API + data tools | FastAPI + MCP (`api/` + `server/`) | **Render** (one Docker image) |

Flow: browser → Vercel → `POST /api/analyze` on Render → CrewAI → MCP tools on the same container (`MCP_URL=http://127.0.0.1:8765`).

**Deploy guide (PC off, like your portfolio):** [deploy/RENDER.md](./deploy/RENDER.md)

Legacy GCP-only steps remain in `web/README.md` if you regain Cloud access.
