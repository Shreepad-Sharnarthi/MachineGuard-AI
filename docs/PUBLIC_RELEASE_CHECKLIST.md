# Public release checklist

Status as of Phase 4 (2026-12-26): repository is **public-ready but still
private**. Nothing below has been flipped yet — each step needs the owner's
explicit approval.

## Done in Phase 4
- [x] Secret/privacy audit of working tree (no real secrets; only local-dev
      placeholders and test fixtures — see Phase 4 report)
- [x] `.gitignore` covers `.env`, ML data, model artifacts, databases
- [x] `.env.example` contains placeholders only
- [x] CI workflow written + validated locally (backend tests, ML tests,
      frontend build) at local `.github/workflows/ci.yml` — upload pending:
      the GitHub App integration lacks `workflows` permission (403 on push)
- [x] Real dashboard screenshots captured locally (`docs/screenshots/`:
      dashboard-normal.png, dashboard-fault-injected.png, cmapss-panel.png)
      — binary upload pending, see manual steps
- [x] README polish: badges, architecture, metrics, screenshots, quickstart
- [x] `LICENSE` (MIT — owner can change) and `CONTRIBUTING.md`
- [x] Issue/PR templates

## Owner decisions / manual steps to go public
1. **Rename (optional but recommended):** current name starts with a hyphen
   (`-Industrial-Predictive-Maintenance-Anomaly-Detection-Platform`).
   Proposed: `MachineGuard-AI` (no repo with that name under the account as
   of 2026-12-26). GitHub redirects old URLs, but Render services connected
   to the repo may need reconnecting/redeploy verification after a rename.
2. **Upload CI workflow:** create `.github/workflows/ci.yml` in GitHub web
   UI (paste local file) or grant the app workflows permission and re-push;
   confirm Actions run green, then add CI badge to README.
3. **Upload screenshots + embed:** add the three PNGs from local
   `docs/screenshots/` (GitHub web upload or `git add`), then replace the
   Screenshots note in README with image embeds.
4. **Flip visibility:** Settings → General → Danger Zone → Change visibility
   → Public. Review the final README/screenshots first.
5. **Repo metadata:** set description and topics (proposal in Phase 4 report).
6. **After public:** update portfolio/resume/LinkedIn links to the repo,
   confirm CI badge goes green on the public repo, re-check live demo +
   API health after any rename/reconnect.
7. **GitHub profile sidebar:** verify LinkedIn URL and timezone in Settings
   (separate from this repo).

## Known limitations to keep honest after going public
- Live dashboard simulator RUL is a labelled heuristic, not the trained model.
- C-MAPSS is NASA physics-simulation data (FD001, easiest subset), not field data.
- Render free tier: API sleeps when idle; free PostgreSQL expires ~30 days
  after creation, then the API falls back to ephemeral SQLite.
- First ML prediction after a cold deploy waits for train-on-startup (~80 s
  on Render free); status is exposed at `/api/v1/ml/model-info`.
