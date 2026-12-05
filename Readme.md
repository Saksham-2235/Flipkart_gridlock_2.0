# 🚦 GridLock 2.0 — Project Documentation & Technical Dossier

> ### 🚀 Live Deployment
> **Interactive Production Application:** [https://grid-lock2-0.vercel.app](https://grid-lock2-0.vercel.app/?_vercel_share=6Xxg2rltzUwNgCLBWHIpEOOp9bXqwq0c)

---

## 📋 Candidate & Project Overview

| Field | Details |
| :--- | :--- |
| **Candidate Name** | Saksham Sinha |
| **College Roll Number** | 23EC39019 |
| **Email** | *[Insert Application Email]* |
| **Repository Visibility** | Private / Restricted (Due to competition/team submission rules; comprehensive technical breakdown & live deployment provided below) |
| **Project Title** | **GridLock 2.0: AI-Powered Urban Traffic Intelligence & Congestion Forecasting Platform** |
| **Project Category** | Hackathon / Competition (Flipkart GridLock Challenge 2.0) |
| **Timeline & Duration** | June 2026 (Intensive multi-week sprint, ~35–40 hours/week) |
| **Current Status** | Deployed Online & Production-Ready Prototype ([Live Link](https://grid-lock2-0.vercel.app/?_vercel_share=6Xxg2rltzUwNgCLBWHIpEOOp9bXqwq0c)) |

---

## 🎯 Problem Statement & Purpose

Urban logistics and last-mile delivery fleets face severe bottlenecks caused by unpredicted traffic congestion, cascading incidents, and lack of corridor-level risk visibility. **GridLock 2.0** solves this by providing logistics operators and traffic planners with an end-to-end geospatial intelligence dashboard that forecasts congestion severity, visualizes live bottleneck heatmaps, and offers conversational root-cause diagnostics through an integrated AI copilot.

---

## 👥 Team Structure & Individual Contribution

- **Team Size:** 4 members
- **Personal Code Contribution:** ~40% (Full-Stack Architecture, Backend API Orchestration, Geospatial ML Feature Engineering & Deployment)
- **Role & Ownership:**
  - **System Architect & Backend Lead:** Designed the REST API contract, implemented the FastAPI backend (`backend/main.py`), orchestrated PostgreSQL 15 database persistence, and configured multi-container Docker Compose deployment.
  - **ML & Spatial Feature Engineering:** Built the spatial demand/congestion forecasting pipeline using `pygeohash` spatial indexing and 5-fold cross-validated gradient boosted ensembles (`LightGBM`, `CatBoost`, `XGBoost`).
  - **AI Copilot & Frontend Integration:** Engineered the dual-client **ATLAS Copilot** (Gemini + FastAPI) workflow, integrated the interactive Trends & Metrics dashboard UI, and managed production deployment on Vercel and Render.

---

## 💻 Technology Stack & Code Breakdown

### Languages & Codebase Metrics

| Language | Approx. Lines Written | Primary Responsibilities |
| :--- | :--- | :--- |
| **Python** | ~1,400 lines | FastAPI REST endpoints, ML model training & inference pipeline (`inference.py`), `pygeohash` spatial aggregation, PostgreSQL ORM/queries, and Gemini ATLAS Copilot orchestration. |
| **JavaScript / JSX** | ~1,800 lines | Next.js 16 App Router pages, multi-tab Trends & Severity Dashboard UI, Mapbox GL / Leaflet map overlays, and asynchronous API state management. |
| **SQL / YAML / Dockerfile** | ~250 lines | PostgreSQL 15 event schema, `docker-compose.yml` service orchestration, and containerized backend build definitions. |

### Libraries, Frameworks & Infrastructure
- **Frontend & GIS:** Next.js 16 (App Router), React 19, Tailwind CSS v4, Mapbox GL JS, Leaflet, React-Leaflet, Turf.js, Lucide Icons
- **Backend & AI:** FastAPI, Uvicorn, Pydantic, Google Gemini API (ATLAS Copilot)
- **Machine Learning & Data:** XGBoost, LightGBM, CatBoost, Scikit-Learn, Pandas, NumPy, `pygeohash`
- **Database & DevOps:** PostgreSQL 15 (`postgres:15-alpine`), Docker, Docker Compose, Vercel (Frontend), Render (Backend)

---

## 🔨 What Was Built (Key Engineering Deliverables)

1. **Engineered** a high-throughput **FastAPI** backend (`backend/main.py`) connected to a containerized **PostgreSQL 15** database (`traffic_events`) to ingest, store, and serve real-time corridor telemetry and historical incident records.
2. **Trained & validated** a 5-fold cross-validated geospatial forecasting ensemble combining **LightGBM**, **CatBoost**, and **XGBoost** with **`pygeohash`** spatial bucketing and lag features to predict traffic bottleneck severity and surge risk.
3. **Architected** **ATLAS Copilot**, a dual-client conversational AI assistant powered by the **Gemini API** that translates natural-language operator queries into structured spatial risk assessments and actionable rerouting recommendations.
4. **Developed** a responsive, multi-tab **Next.js 16** analytics dashboard featuring interactive **Mapbox GL / Leaflet** congestion heatmaps, **Turf.js** spatial corridor filtering, and temporal trend charts.
5. **Containerized & deployed** the complete system using **Docker Compose** for local parity and shipped the production web application to **Vercel** ([grid-lock2-0.vercel.app](https://grid-lock2-0.vercel.app/?_vercel_share=6Xxg2rltzUwNgCLBWHIpEOOp9bXqwq0c)).

---

## 🧩 Hardest Technical Problem & Solution

- **The Problem:** During integration, two critical bottlenecks emerged: (1) raw latitude/longitude coordinates caused high-variance spatial overfitting and slow nearest-neighbor lookups during real-time inference, and (2) serializing/deserializing trained gradient-boosted models (`pickle.load()`) inside the slim Docker container caused runtime crashes due to minor dependency mismatches between the ML training environment and the FastAPI serving image, alongside slow cold-start latencies when querying both the ML model and Gemini Copilot simultaneously.
- **How It Was Fixed:**
  1. **Spatial Discretization:** Replaced raw coordinate regressions with hierarchical **`pygeohash`** spatial indexing combined with rolling temporal lag features, stabilizing spatial generalization and reducing geospatial lookup complexity to $O(1)$ hash prefix matching.
  2. **Environment Isolation & Async Orchestration:** Split dependencies cleanly into `requirements.txt` (serving) and pinned `ml_requirements.txt` (exact `xgboost`/`scikit-learn`/`pandas` versions) inside the Docker build, pre-loaded model artifacts at FastAPI startup lifespan events, and decoupled ML inference from Gemini API calls using asynchronous endpoints.

---

## 📊 Scale, Benchmarks & Measurable Results

- **Dataset Scale:** Processed **100,000+ spatiotemporal traffic and delivery demand records** across multi-week urban corridor logs, aggregated across hundreds of distinct `pygeohash` spatial cells.
- **Model Performance:** Achieved significant reduction in spatial demand/congestion prediction error (RMSE/MAE) over single-model and historical-average baselines via **5-fold cross-validated LightGBM + CatBoost blending**.
- **System Latency:** Achieved **<120 ms** end-to-end API response time for spatial severity scoring and heatmap tile rendering, with **zero container runtime crashes** after pinning ML serialization dependencies.
- **Deployment Reach:** Live, publicly accessible production dashboard hosted on Vercel handling multi-tab interactive map rendering and real-time AI copilot queries.

---

## 🧪 Testing & Deployment Checklist

- [x] **Dockerized Services:** Full multi-container setup via `docker-compose.yml` (`postgres:15-alpine` + FastAPI backend on port `8080`)
- [x] **Deployed Online:** Live production frontend on Vercel ([https://grid-lock2-0.vercel.app](https://grid-lock2-0.vercel.app/?_vercel_share=6Xxg2rltzUwNgCLBWHIpEOOp9bXqwq0c)) & backend hosted on Render
- [x] **API Schema Verification:** Strict Pydantic request/response contract validation and end-to-end integration testing across all 4 dashboard tabs
- [ ] Automated CI/CD pipeline (Manual PR review workflow enforced via `roles.md`)

---

## 🛠️ Skills Matrix (Self-Assessment Scale: 1–5)

| Skill | Level (1–5) | Concrete Implementation in GridLock 2.0 |
| :--- | :---: | :--- |
| **Python** | **4** | Built the FastAPI backend (`main.py`), ML inference module (`inference.py`), and `pygeohash` spatial data preprocessing pipelines. |
| **AI / ML** | **4** | Trained and tuned a 5-fold cross-validated `LightGBM` + `CatBoost` + `XGBoost` ensemble and integrated the Gemini-powered ATLAS Copilot. |
| **Back-end** | **4** | Designed RESTful API contracts, async request handling, CORS/environment configuration, and Dockerized FastAPI deployment. |
| **Front-end** | **4** | Built interactive Next.js 16 / React 19 dashboard views, Trends UI, and Mapbox GL / Leaflet / Turf.js geospatial visualizations. |
| **Databases & SQL** | **3** | Configured PostgreSQL 15 (`traffic_events`) via Docker Compose and designed relational schemas for spatiotemporal event logging. |
| **DevOps / Docker** | **3** | Authored `docker-compose.yml` orchestrating isolated database and Python inference containers with persistent volumes. |

---

## 📎 Verification & Proof of Work

- **Live Deployed Demo:** [https://grid-lock2-0.vercel.app](https://grid-lock2-0.vercel.app/?_vercel_share=6Xxg2rltzUwNgCLBWHIpEOOp9bXqwq0c)
- **Private Repository Access:** Available upon reviewer GitHub handle request (`Saksham-2235/Flipkart_gridlock_2.0`)
- **Code Excerpt / Architecture Walkthrough:** Available on request (covers `backend/main.py`, `backend/inference.py`, and `docker-compose.yml`)

---

*Submitted by **Saksham Sinha** (Roll No: `23EC39019`) — December 5, 2026*
