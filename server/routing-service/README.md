# UrbanPulse Routing Service

The **Routing Service** is the central intelligence module of the UrbanPulse multi-tenant bike routing platform. It is engineered with **Clean Architecture** to perform multi-attribute dynamic pathfinding, user preference profile optimization, turn-by-turn navigation generation, ETA estimation, and candidate route ranking.

---

## 🏛 Architectural Overview & Design Decisions

### Clean Architecture Layers
```
┌─────────────────────────────────────────────────────────────┐
│                 API Gateway / Controllers                   │
│   (routers/routing_router.py, controllers/routing_ctrl.py)  │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                    Application Services                     │
│  (route_generator.py, alternative_generator.py, validator)  │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                    Core Domain Engines                      │
│ (modified_astar.py, heuristics/, cost_evaluator.py, ranker) │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                     Infrastructure & Data                   │
│      (map_service_client.py, redis_cache.py, config)        │
└─────────────────────────────────────────────────────────────┘
```

1. **Separation of Concerns**: Controllers hold zero business logic; they validate input and delegate immediately to domain services.
2. **Graph Ownership**: The **Map Service** owns the physical road network graph. The **Routing Service** consumes graph metadata on demand.
3. **Multi-Tenancy**: The Routing Service accepts `tenant_id` via headers (`X-Tenant-ID`) or payload for auditing, request tracing, and isolated log analytics.

---

## 🚀 Key Features

### 1. Modular Modified A* Algorithm
- **Extensible Heuristics**: Interchangeable heuristic strategies using the Strategy Pattern (`Euclidean`, `Haversine`, `Traffic-Aware`, `Bike-Aware`).
- **Dynamic Priority Queue**: `f(n) = g(n) + w * h(n)` ordering with deterministic tie-breaking.
- **Profiling Hooks**: Measures node expansion count (`nodes_expanded`) and runtime latency (`execution_time_ms`).

### 2. Multi-Attribute Dynamic Cost Engine
Edge cost evaluation factors non-hardcoded configurable parameters:
- **Physical Distance**
- **Traffic Congestion & Speed Degradation**
- **Bike Lane Infrastructure** (Bonus for separated, painted, shared lanes)
- **Surface Quality** (Asphalt vs Cobblestone/Unpaved penalties)
- **Road Class Hierarchy** (Highways vs Residential vs Cycleways)
- **Fixed Delays** (Traffic signals & Roundabouts)
- **Hazards & Restrictions** (Construction zones, active incidents, road closures, illegal turns, one-way constraints)

### 3. User Preference Profiles
- `fastest`: Minimizes total travel duration and traffic congestion delays.
- `shortest`: Prioritizes minimum physical distance.
- `balanced`: Tradeoff between duration, distance, and cycling comfort.
- `bike_friendly`: Maximizes usage of dedicated cycleways and residential streets while avoiding highways.
- `scenic`: Prefers quiet residential streets and parks.
- `avoid_highways`: Imposes heavy penalties on high-speed highways.
- `avoid_construction`: Prohibits routes passing through active construction zones.
- `prefer_residential`: Applies cost discounts to peaceful residential roads.

### 4. Turn-by-Turn Navigation & Polyline Generation
- Analyzes azimuth bearings and turn angles to generate human-readable navigation steps (`Head`, `Turn Left`, `Turn Right`, `Continue Straight`, `Roundabout`, `Exit Roundabout`, `Destination Reached`).
- Formats coordinate arrays and produces 5-decimal precision **Google Encoded Polylines**.

---

## 🛠 Tech Stack

- **Python 3.10+**
- **FastAPI** (Async Web Framework)
- **NetworkX** (Graph Processing)
- **NumPy & SciPy** (Numerical and spatial computations)
- **Pydantic & Pydantic-Settings** (Data validation and environment configuration)
- **Redis Client** (Prepared route/graph caching)
- **gRPC / Protocol Buffers** (Prepared proto schemas in `app/proto/`)

---

## 📁 Directory Structure

```
server/routing-service/
├── main.py                     # FastAPI application entrypoint
├── requirements.txt            # Dependency specification
├── .env.example                # Environment variables template
├── README.md                   # Complete service documentation
└── app/
    ├── algorithms/             # Modified A* algorithm engine
    ├── ai/                     # Prepared future AI interfaces
    ├── cache/                  # Memory & prepared Redis cache
    ├── clients/                # Map Service integration client
    ├── config/                 # Application settings & settings models
    ├── controllers/            # API endpoints controllers (No business logic)
    ├── cost_engine/            # Dynamic edge cost evaluator
    ├── errors/                 # Domain exception hierarchy
    ├── eta/                    # ETA & delay calculator
    ├── grpc/                   # Prepared gRPC service handlers
    ├── heuristics/             # Interchangeable A* heuristics
    ├── instructions/           # Turn-by-turn navigation generator
    ├── middlewares/            # Request tracing, rate limiting & error handling
    ├── models/                 # Domain graph data models
    ├── polyline/               # Polyline encoder & coordinate formatter
    ├── preferences/            # User profile weight tuners
    ├── proto/                  # Protocol Buffers schema definition (.proto)
    ├── ranking/                # Candidate route ranker & confidence scorer
    ├── routers/                # FastAPI APIRouter endpoints definitions
    ├── schemas/                # Request & Response Pydantic models
    ├── services/               # Core routing application services
    ├── traffic/                # Traffic evaluator & speed factor module
    ├── utils/                  # Structured logger & utilities
    ├── validators/             # Coordinate & network connectivity validator
    └── weights/                # Configurable cost weights schema
```

---

## ⚡ Quick Start & Startup Instructions

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

### 3. Run Development Server
```bash
uvicorn main:app --host 0.0.0.0 --port 8002 --reload
```

The service will start at: `http://localhost:8002`

Interactive API Documentation:
- Swagger UI: `http://localhost:8002/docs`
- ReDoc: `http://localhost:8002/redoc`

---

## 🌐 API Endpoints Reference

### 1. `POST /route`
Computes single optimal route based on origin, destination, profile, and heuristic.

### 2. `POST /route/alternative`
Generates multiple candidate routes (`Fastest`, `Balanced`, `Bike Friendly`), returning ranked candidates with confidence scores.

### 3. `POST /route/validate`
Validates coordinate boundaries and checks graph reachability between origin and destination.

### 4. `POST /eta`
Calculates distance, travel time, average speed, and traffic delay metrics.

### 5. `GET /algorithms`
Returns information on available pathfinding search engines and supported heuristics.

### 6. `GET /health`
Service diagnostic health check.

---

## 🎓 B.Tech Viva & Research Explanation Guide

When explaining this project in an academic or technical evaluation:

1. **Why Modified A* instead of Standard Dijkstra?**
   - Standard Dijkstra explores in all directions ($O(E + V \log V)$ worst-case spatial expansion).
   - Modified A* utilizes an **admissible heuristic** $h(n)$ to guide the search towards the destination, reducing explored nodes significantly (e.g. from hundreds down to ~20 nodes per request).

2. **How does the Dynamic Cost Engine work?**
   - Edge cost is not just physical distance $d$.
   - Cost $c(e) = (d \times w_d \times \text{modifier}_{\text{bike}} \times \text{modifier}_{\text{surface}} \times \text{modifier}_{\text{class}}) + \text{cost}_{\text{traffic}} + \text{delays}_{\text{signals}} + \text{penalties}_{\text{construction}}$.
   - If a road is closed or an illegal turn is attempted, $c(e) = \infty$, guaranteeing safety and legality.

3. **How does Multi-Tenancy work?**
   - The Routing Service receives `X-Tenant-ID` in request headers.
   - Logs, metric traces, and cache keys are namespaced by tenant without polluting core business logic.
