# 🚦 GridLock 2.0

An AI-powered urban traffic intelligence, congestion forecasting, and incident severity platform built for **Flipkart GridLock Round 2**. GridLock 2.0 combines geospatial heatmaps, machine learning severity prediction, historical trend analytics, and an interactive **ATLAS Copilot** assistant in a unified multi-tab dashboard.

> ### 🚀 Live Deployment
> **Try the live application here:** [**https://grid-lock2-0.vercel.app**](https://grid-lock2-0.vercel.app/?_vercel_share=6Xxg2rltzUwNgCLBWHIpEOOp9bXqwq0c)

---

## ✨ Key Features

- **Interactive Geospatial Traffic Map:** Real-time traffic visualization and congestion heatmaps powered by **Mapbox GL**, **Leaflet**, and **Turf.js** geospatial analysis.
- **ML-Powered Congestion & Severity Prediction:** **XGBoost** and **Scikit-Learn** inference pipeline predicting incident severity scores and traffic bottlenecks.
- **ATLAS Copilot (Dual-Client AI Assistant):** Integrated conversational copilot powered by **Gemini** and **FastAPI** to query traffic anomalies, analyze corridor risks, and recommend routing interventions.
- **Interactive Trends & Metrics Dashboard:** Multi-tab analytical views featuring severity scorecards, temporal congestion trends, and event breakdowns.
- **Dockerized Full-Stack Architecture:** Containerized **FastAPI** backend and **PostgreSQL 15** event database orchestrated via Docker Compose, paired with a **Next.js 16** frontend deployed on Vercel.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, Tailwind CSS v4, Lucide Icons |
| **Mapping & GIS** | Mapbox GL JS, Leaflet, React-Leaflet, Turf.js |
| **Backend & AI** | FastAPI (Python), Gemini API (ATLAS Copilot) |
| **Machine Learning** | XGBoost, Scikit-Learn, Pandas |
| **Database & Infra** | PostgreSQL 15 (`postgres:15-alpine`), Docker, Docker Compose, Vercel |

---

## 📂 Repository Structure

```text
Flipkart_gridlock_2.0/
├── backend/                  # FastAPI server, Gemini integration & ML inference
│   ├── main.py               # API endpoints & ATLAS Copilot orchestration
│   ├── inference.py          # XGBoost / Scikit-Learn model loading & prediction
│   ├── requirements.txt      # Backend service dependencies
│   └── ml_requirements.txt   # ML environment dependencies (XGBoost, Pandas, Sklearn)
├── frontend/                 # Frontend modules & MapView components
├── src/app/                  # Next.js App Router pages, layouts & Trends UI
├── public/                   # Static assets
├── docker-compose.yml        # PostgreSQL 15 + FastAPI container orchestration
├── roles.md                  # Team workflow, lane discipline & PR guidelines
└── package.json              # Frontend dependencies & scripts
