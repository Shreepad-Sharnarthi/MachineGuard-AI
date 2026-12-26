# Public release checklist

Status: repository renamed to `MachineGuard-AI` and made **public** on
2026-12-26 with the owner's explicit approval. Description, website and
topics set; CI green; screenshots embedded in README.

## Done in Phase 4
- [x] Secret/privacy audit of working tree (no real secrets; only local-dev
      placeholders and test fixtures — see Phase 4 report)
- [x] `.gitignore` covers `.env`, ML data, model artifacts, databases
- [x] `.env.example` contains placeholders only
- [x] CI workflow uploaded via GitHub web UI (`.github/workflows/ci.yml`);
      Actions runs green (backend + ML tests, frontend build); CI badge in README
- [x] Real dashboard screenshots uploaded to `docs/screenshots/` and
      embedded in README
- [x] README polish: badges, architecture, metrics, screenshots, quickstart
- [x] `LICENSE` (MIT — owner can change) and `CONTRIBUTING.md`
- [x] Issue/PR templates

## Owner decisions / manual steps to go public
1. **Rename (optional but recommended):** current name starts with a hyphen
   (`-Industrial-Predictive-Maintenance-Anomaly-Detection-Platform`).
   Proposed: `MachineGuard-AI` (no repo with that name under the account as
   of 2026-12-26). GitHub redirects old URLs, but Render services connected
   to the repo may need reconnecting/redeploy verification after a rename.
2. ~~Upload CI workflow + screenshots~~ — done 2026-12-26, CI green.
3. **Flip visibility:** Settings → General → Danger Zone → Change visibility
   → Public. Review the final README/screenshots first.
4. **Repo metadata:** set description and topics (proposal in Phase 4 report).
5. **After public:** update portfolio/resume/LinkedIn links to the repo,
   confirm CI badge goes green on the public repo, re-check live demo +
   API health after any rename/reconnect.
6. **GitHub profile sidebar:** verify LinkedIn URL and timezone in Settings
   (separate from this repo).

## Known limitations to keep honest after going public
- Live dashboard simulator RUL is a labelled heuristic, not the trained model.
- C-MAPSS is NASA physics-simulation data (FD001, easiest subset), not field data.
- Render free tier: API sleeps when idle; free PostgreSQL expires ~30 days
  after creation, then the API falls back to ephemeral SQLite.
- First ML prediction after a cold deploy waits for train-on-startup (~80 s
  on Render free); status is exposed at `/api/v1/ml/model-info`.
