# UrbanPulse Map Service

> **Geographic Information System (GIS) & Map Intelligence Microservice**

The **Map Service** is the central GIS source of truth for the UrbanPulse platform. It is responsible for loading OpenStreetMap (OSM) geographic data, building and managing spatial road network graphs, performing spatial indexing and nearest-neighbor lookups, ingesting real-time TomTom traffic data, and serving rich road segment metadata to upstream services (such as the Routing Service).

> [!IMPORTANT]
> **Architectural Boundary Disclaimer**: This service is strictly responsible for geographic and map intelligence only. It **does NOT** perform any routing, pathfinding (A*, Dijkstra), ETA calculation, route optimization, or turn-by-turn navigation. Those functions belong exclusively to the **Routing Service**.

---

## Technical Architecture & Clean Architecture Blueprint

The project is structured according to **Clean Architecture** principles, enforcing strict separation of concerns across layers:

```
server/map-service/
├── app/
│   ├── main.py                      # FastAPI Application lifespan & router assembly
│   ├── config/
│   │   ├── __init__.py
│   │   └── settings.py              # Strongly-typed environment configuration (Pydantic)
│   ├── errors/
│   │   ├── __init__.py
│   │   ├── exceptions.py           # Domain exception hierarchy (400, 404, 429, 503)
│   │   └── handlers.py             # Global FastAPI exception handler middleware
│   ├── middlewares/
│   │   ├── __init__.py
│   │   ├── tenant.py               # Tenant ID extraction & audit context middleware
│   │   ├── rate_limit.py           # Sliding-window in-memory rate limiter middleware
│   │   └── logging.py              # Structured logging & request correlation ID middleware
│   ├── validators/
│   │   ├── __init__.py
│   │   └── coordinates.py          # Strict boundary checks for lat (-90..90) & lon (-180..180)
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── common.py               # Standardized API response & error wrappers
│   │   ├── spatial.py              # Coordinate & GeoJSON geometry Pydantic schemas
│   │   ├── graph.py                # Node, Edge, Version & Statistics schemas
│   │   ├── road.py                 # Road metadata, turn restrictions & attribute schemas
│   │   └── traffic.py              # Traffic flow speed & incident report schemas
│   ├── models/
│   │   ├── __init__.py
│   │   ├── graph.py                # Dataclasses for Node, Edge & Graph metadata
│   │   ├── road.py                 # Dataclasses for Road attributes (surface, lanes, width)
│   │   └── traffic.py              # Dataclasses for Traffic Flow & Incidents
│   ├── cache/
│   │   ├── __init__.py
│   │   ├── memory.py               # Thread-safe in-memory Graph cache & version engine
│   │   └── redis.py                # Prepared Redis cache interface with fallback store
│   ├── graph/
│   │   ├── __init__.py
│   │   ├── builder.py              # OSMnx / NetworkX graph builder & metadata enricher
│   │   ├── indexer.py              # Sub-millisecond R-Tree spatial index engine
│   │   └── manager.py              # Zero-downtime graph manager & hot-reloader
│   ├── traffic/
│   │   ├── __init__.py
│   │   ├── client.py               # TomTom Traffic API HTTP client (flow & incidents)
│   │   ├── service.py              # Traffic ingestion & map matching service
│   │   └── scheduler.py            # Background periodic traffic refresh scheduler
│   ├── repositories/
│   │   ├── __init__.py
│   │   ├── osm_repository.py       # OSM download & local GraphML disk cache repository
│   │   └── graph_repository.py     # Graph node/edge spatial access repository
│   ├── services/
│   │   ├── __init__.py
│   │   ├── map_service.py          # GIS business logic (nearest node/edge, polygon queries)
│   │   ├── geocoding_service.py    # Forward & Reverse geocoding service
│   │   └── traffic_service.py      # Real-time traffic intelligence query service
│   ├── controllers/
│   │   ├── __init__.py
│   │   ├── health_controller.py    # GET /health & GET /map/status endpoints
│   │   ├── graph_controller.py     # GET /graph/version, GET /graph/statistics, POST /graph/reload
│   │   ├── spatial_controller.py   # GET /nearest-node, GET /nearest-edge, GET /road
│   │   └── traffic_controller.py   # GET /traffic, GET /incidents
│   ├── proto/                      # Protocol Buffers (Preparation)
│   │   └── map_service.proto       # gRPC contract definition file
│   ├── grpc/                       # gRPC Servicers (Preparation)
│   │   └── servicers.py            # Prepared gRPC servicer skeletons
│   ├── clients/                    # Outbound gRPC Clients (Preparation)
│   │   └── routing_client.py       # Routing service notification client stub
│   └── utils/
│       ├── __init__.py
│       ├── geo.py                  # Haversine distance, azimuth bearing & bbox math
│       └── logger.py               # Structured application logger
├── .env.example                    # Environment template with placeholders
├── requirements.txt                # Python package dependencies
└── README.md                       # Documentation
```

---

## API Specifications

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Liveness & Readiness check probes |
| `GET` | `/map/status` | Operational status, active graph details & component metrics |
| `GET` | `/graph/version` | Returns current graph version ID, region, node count, edge count |
| `GET` | `/graph/statistics` | Returns network length, intersection count & highway breakdown |
| `POST` | `/graph/reload` | Hot-reloads road network graph without service restart |
| `GET` | `/nearest-node` | Finds nearest road network node to `(latitude, longitude)` |
| `GET` | `/nearest-edge` | Finds nearest road segment edge to `(latitude, longitude)` |
| `GET` | `/road` | Queries detailed attributes for edge `(u, v, key)` |
| `GET` | `/traffic` | Real-time traffic flow speed & congestion level for coordinate |
| `GET` | `/incidents` | Real-time traffic incidents & closures inside bounding box |
| `GET` | `/geocode/reverse` | Reverse geocodes coordinate point to street name & details |
| `GET` | `/geocode/forward` | Forward geocodes place query to coordinate candidates |

---

## Architectural Decisions & Rationale

1. **OSMnx & NetworkX Data Pipeline**:
   - Downloads OpenStreetMap road networks for requested regions (initially Bangalore, India, extensible to any global city).
   - Simplifies graph topology while preserving physical geometries, bearings, turn restrictions, and highway classifications.
   - Caches raw `.graphml` files locally to allow instant cold-start loading without network dependency.

2. **R-Tree Spatial Indexing (`rtree` & `shapely`)**:
   - Nearest-node and nearest-edge spatial queries use an R-Tree bounding-box spatial index.
   - Sub-millisecond lookup latency even for networks containing 100,000+ nodes and edges.

3. **Zero-Downtime Hot-Reloading**:
   - The `GraphManager` generates deterministic version IDs (`v1_<hash>`) for each graph load.
   - Swaps in-memory references atomically via thread-safe read/write locks (`MemoryGraphCache`), eliminating service restarts during map updates.

4. **TomTom Traffic Ingestion & Caching**:
   - Integrates with TomTom Traffic API v4 for Flow Segment Data and Incidents.
   - API keys are managed exclusively via environment variables (`TOMTOM_API_KEY`).
   - Integrates with an in-memory & Redis cache interface to protect rate limits and serve low-latency responses.

5. **Multi-Tenancy Audit Headers**:
   - Accepts `x-tenant-id` HTTP headers passed by upstream API Gateways.
   - Attaches tenant context to request logging for auditing without coupling tenant isolation into spatial graph queries.

6. **Prepared gRPC Architecture**:
   - Includes `map_service.proto` definitions for future high-performance inter-service communication with the Routing Service.

---

## Startup & Execution Instructions

### 1. Prerequisites
- Python 3.10+ installed.

### 2. Environment Setup
Create a `.env` file from `.env.example`:
```bash
cp .env.example .env
```

Set environment variables in `.env`:
```ini
MAP_REGION=Bangalore, India
NETWORK_TYPE=bike
TOMTOM_API_KEY=your_tomtom_api_key_here
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Run Development Server
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 5. Access Interactive API Documentation
- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)
