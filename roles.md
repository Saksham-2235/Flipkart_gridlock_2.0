# Contributing to GridLock Round 2

## The One Rule That Cannot Break

**Never push directly to `main`.** The Docker infrastructure and the mock API that Teammates 3 and 4 are building against live on `main`. A broken `main` means the entire frontend stream is blocked.

Teammate 2 is the sole merge authority for `main` during the sprint.

---

## Branch Naming

Create your branch immediately after cloning. Use this exact format:

```bash
git checkout -b feature/<your-name>-<task>
```

| Teammate | Example branch name |
|---|---|
| Teammate 1 | `feature/t1-xgboost-training` |
| Teammate 2 | `feature/t2-fastapi-gemini` |
| Teammate 3 | `feature/t3-nextjs-dashboard` |
| Teammate 4 | `feature/t4-mapbox-heatmap` |

---

## Commit Often

Don't wait for a feature to be complete before committing. Commit every time something works — even partially. A commit is a checkpoint you can roll back to at 2 AM.

```bash
git add .
git commit -m "feat: add severity score card to metrics dashboard"
git push origin feature/t3-nextjs-dashboard
```

**Good commit message prefixes:**
- `feat:` — new functionality
- `fix:` — bug fix
- `chore:` — setup, config, dependencies
- `docs:` — README, comments

---

## Opening a Pull Request

When you hit a milestone, open a PR on GitHub against `main`. Tag Teammate 2 for review. Include what you built, what's still a stub, and whether it's safe to merge.

Teammate 2 will merge it. Do not merge your own PR.

---

## Lane Discipline — What You Touch

| Teammate | You own | You do NOT touch |
|---|---|---|
| Teammate 1 | `backend/inference.py`, `ml_requirements.txt` | `main.py`, frontend |
| Teammate 2 | `backend/main.py`, `docker-compose.yml`, `backend/requirements.txt` | `inference.py`, frontend |
| Teammate 3 | `frontend/app/`, `frontend/components/` (forms + dashboard) | `MapView.tsx`, backend |
| Teammate 4 | `frontend/components/MapView.tsx` | Other components, backend |

If you need something from another lane, open a message in the group chat — do not edit their files directly.

---

## The API Contract Is Frozen

The request and response schema in `README.md` is locked for the duration of the sprint. Do not rename fields, change data types, or add new keys without a full team sync. The entire parallel build strategy depends on this contract not moving.

--- 

## Day 3 Merge Checklist (Teammate 2)

Before plugging in `inference.py`, run this inside your WSL environment:
```bash
pip install -r backend/ml_requirements.txt
```
This syncs Teammate 1's exact `xgboost`, `scikit-learn`, and `pandas` versions into the FastAPI environment. Skip this and the Docker container crashes on `pickle.load()`.