# 🚲 UrbanPulse — Multi-Tenant Intelligent Bike Routing Platform

[![Architecture Specification](https://img.shields.io/badge/Architecture-HLD%20%26%20LLD%20Docs-blue)](architecture.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2015-black)](client/)
[![FastAPI](https://img.shields.io/badge/GIS%20%26%20Routing-FastAPI%20%7C%20Python-009688)](server/)
[![Node.js](https://img.shields.io/badge/Gateway%20%26%20Auth-Node.js%20%7C%20TypeScript-339933)](server/)

**UrbanPulse** is a cloud-native, microservices-driven intelligent urban navigation and routing platform tailored specifically for cyclist safety, dynamic route optimization, and real-time spatial awareness. Built with multi-tenant enterprise data isolation at its core, UrbanPulse computes optimal bike paths using modified weighted A* algorithms on enriched OpenStreetMap graphs, incorporating live traffic data, surface conditions, dedicated bike lanes, and turn penalties.

---

## 📖 Architecture & Design Documentation

> [!IMPORTANT]
> For complete **High-Level Design (HLD)** and **Low-Level Design (LLD)** specifications, sequence diagrams, dynamic cost mathematical formulations, data schemas, and microservice component box layouts, please consult the comprehensive architecture document:
>
> 📁 **[UrbanPulse System Architecture Specification (`architecture.md`)](architecture.md)**

---

## ✨ Key Features

- 🚴 **Multi-Attribute Intelligent Routing**: Modified A* pathfinding incorporating length, speed limits, congestion ratio ($C_e$), bike lane factors, surface penalties, turn costs, and signal waiting times.
- 🏢 **Strict Multi-Tenant Isolation**: Shared database with document-level tenant scoping (`tenantId`), isolated Redis cache keys (`tenant:{tenantId}:*`), and deterministic WebSocket room namespacing (`tenant:{tenantId}:{channel}`).
- 🗺️ **GIS & Spatial Intelligence**: High-performance spatial indexing via R-Trees ($O(\log N)$ nearest node lookup), OpenStreetMap parsing via OSMnx, and live traffic ingestion from TomTom APIs.
- 🔄 **Zero-Downtime Graph Hot-Reloading**: In-memory graph updating and spatial index swap without microservice downtime.
- ⚡ **Realtime Navigation & Telemetry**: Bidirectional WebSockets (Socket.IO) for active navigation tracking, user presence, rerouting triggers, and traffic incident alerts.
- 🛡️ **Enterprise Security & IAM**: JWT authentication with refresh token rotation, token reuse detection algorithms, automatic family session revocation, rate limiting, and RBAC authorization.

---

## 🏗️ System Architecture Overview

UrbanPulse is organized into a clean microservices topology communicating over REST, gRPC, and WebSockets:

```
                           ┌───────────────────────────────────────────┐
                           │          Client Layer (Next.js 15)        │
                           └─────────────────────┬─────────────────────┘
                                                 │ REST & WebSockets
                                                 ▼
                           ┌───────────────────────────────────────────┐
                           │        API Gateway (Express / TS)         │
                           │                 Port 3000                 │
                           └─────────────────────┬─────────────────────┘
                                                 │ gRPC / HTTP
             ┌─────────────────────────┬─────────┴─────────┬─────────────────────────┐
             ▼                         ▼                   ▼                         ▼
  ┌───────────────────┐     ┌───────────────────┐     ┌───────────────────┐     ┌───────────────────┐
  │   Auth Service    │     │    Map Service    │     │  Routing Service  │     │ Realtime Service  │
  │ (Node.js / gRPC)  │     │ (FastAPI / OSMnx) │     │(FastAPI / NetworkX│     │(Node.js/Socket.IO)│
  │  HTTP 3001 | 50051│     │  HTTP 8000 | 50052│     │  HTTP 8001 | 50053│     │  HTTP 4000 | 50054│
  └──────────┬────────┘     └─────────┬─────────┘     └─────────┬─────────┘     └─────────┬─────────┘
             │                        │                         │                         │
             └────────────────────────┴─────────┬───────────────┴─────────────────────────┘
                                                ▼
                                   ┌───────────────────────────┐
                                   │  Storage & Data Layer     │
                                   │  (MongoDB, Redis, OSM)    │
                                   └───────────────────────────┘
```

For detailed internal box layouts, gRPC proto definitions, and sequence diagrams of each service, refer to **[architecture.md](architecture.md)**.

---

## 🛠️ Tech Stack & Microservices

| Service / Layer | Technology Stack | Core Responsibilities |
| :--- | :--- | :--- |
| **[Frontend Client](client/)** | Next.js 15, React, Leaflet, Tailwind CSS, Zustand | Interactive map interface, turn-by-turn HUD, route preference selection, live tracking. |
| **[API Gateway](server/api-gateway/)** | Node.js, Express, TypeScript | Ingress routing, JWT token parsing, tenant context resolution (`X-Tenant-ID`), rate limiting. |
| **[Auth Service](server/auth-service/)** | Node.js, Express, TypeScript, Mongoose, Bcrypt | IAM, tenant onboarding, refresh token rotation, session revocation, gRPC auth validation. |
| **[Map Service](server/map-service/)** | Python, FastAPI, OSMnx, NetworkX, R-Tree | Graph construction, spatial node matching, traffic ingestion, graph hot-reloading. |
| **[Routing Service](server/routing-service/)** | Python, FastAPI, NetworkX, NumPy | Modified A* pathfinder, multi-attribute dynamic edge evaluation, polyline encoding. |
| **[Realtime Service](server/realtime-service/)** | Node.js, Express, Socket.IO | Room management, user presence engine, real-time location broadcasting, turn alerts. |

---

## 📐 Mathematical Model for Route Scoring

The pathfinder evaluates edge costs dynamically using the following formulation detailed in **[architecture.md](architecture.md)**:

$$f(n) = g(n) + w \cdot h(n)$$

Where edge traversal weight $\text{Cost}(e)$ is defined as:

$$\text{Cost}(e) = \frac{L_e}{V_e \cdot (1 - 0.7 \cdot C_e)} \cdot W_{type} \cdot B_e \cdot S_e + P_{signal} + P_{turn}$$

- $L_e$: Edge segment length
- $V_e$: Base velocity / speed limit
- $C_e$: Real-time congestion ratio ($0.0 \le C_e \le 1.0$)
- $W_{type}$: Road classification penalty (e.g., highway vs. local cycleway)
- $B_e$: Dedicated bike lane discount factor ($0.6 \le B_e \le 1.0$)
- $S_e$: Surface quality multiplier (e.g., paved vs. cobblestone)
- $P_{signal}, P_{turn}$: Turn delay and signal delay penalties

---

## 📁 Repository Structure

```
UrbanPulse/
├── architecture.md           # 📘 Definitive HLD & LLD Specification
├── README.md                 # 📄 Project Overview & Setup Guide
├── .gitignore                # 🙈 Git Exclusion Rules
├── client/                   # 💻 Next.js 15 App Router Frontend
│   ├── app/                  # Application Routes & Pages
│   ├── components/           # UI Components & Map Controls
│   ├── services/             # API Client & Socket Integration
│   └── store/                # Zustand State Management
└── server/                   # ⚙️ Core Backend Microservices Stack
    ├── api-gateway/          # Express Ingress Gateway
    ├── auth-service/         # IAM & Tenant Isolation Engine
    ├── map-service/          # FastAPI GIS & Graph Engine
    ├── routing-service/      # Python Pathfinding Engine
    └── realtime-service/     # Socket.IO Event Engine
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your machine:
- **Node.js**: v18.x or higher
- **Python**: v3.10 or higher
- **MongoDB**: v6.0+ (running locally or via Cloud instance)
- **Redis**: v7.0+ (running locally or via Docker)

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/urbanpulse.git
cd UrbanPulse
```

### 2. Environment Configuration

Configure environment variables for each service in `server/<service-name>/.env` and `client/.env.local`:

```env
# Common Server Variables
PORT=3000
MONGODB_URI=mongodb://localhost:27017/urbanpulse
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_super_secret_jwt_key
```

### 3. Run Microservices

#### Node.js Services (API Gateway, Auth Service, Realtime Service)
```bash
# API Gateway
cd server/api-gateway
npm install
npm run dev

# Auth Service
cd server/auth-service
npm install
npm run dev

# Realtime Service
cd server/realtime-service
npm install
npm run dev
```

#### Python Services (Map Service, Routing Service)
```bash
# Map Service
cd server/map-service
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --port 8000 --reload

# Routing Service
cd server/routing-service
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --port 8001 --reload
```

### 4. Run Frontend Client

```bash
cd client
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 🤝 Contributing & Architecture Rules

When contributing code or modifying components:
1. Always maintain multi-tenant scoping rules (`tenantId` filter on DB queries, Redis key prefixes, Socket rooms).
2. Defer to **[architecture.md](architecture.md)** for inter-service communication protocols and contract definitions.
3. Update unit and integration tests for any modifications to pathfinding logic or auth security checks.

---

## 📜 License

This project is licensed under the [MIT License](LICENSE).
