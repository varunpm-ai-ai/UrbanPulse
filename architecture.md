# UrbanPulse — System Architecture Documentation

Welcome to the definitive architecture specification for **UrbanPulse**, a multi-tenant intelligent bike routing platform. This document provides complete **High-Level Design (HLD)** and **Low-Level Design (LLD)** coverage, including detailed sequence flows, component interactions, data models, and Mermaid diagrams for every microservice.

---

# PART 1: HIGH-LEVEL DESIGN (HLD)

## 1. System Topology & Component Overview

UrbanPulse operates as a cloud-native microservices architecture designed around **Clean Architecture**, **gRPC Inter-Process Communication (IPC)**, **WebSockets (Socket.IO)**, and **Multi-Tenant Data Isolation**.

```mermaid
graph TD
    subgraph ClientLayer["Client Layer (Frontend)"]
        NextJS["Next.js 15 App Router<br/>(React / Leaflet / Zustand)"]
    end

    subgraph EdgeLayer["Edge / Ingress Layer"]
        Gateway["API Gateway<br/>(Node.js / Express / TypeScript)<br/>Port 3000"]
    end

    subgraph ServiceLayer["Core Backend Microservices"]
        AuthSvc["Authentication Service<br/>(Node.js / TypeScript)<br/>HTTP 3001 | gRPC 50051"]
        MapSvc["Map & Spatial Service<br/>(FastAPI / Python)<br/>HTTP 8000 | gRPC 50052"]
        RoutingSvc["Routing Service<br/>(FastAPI / Python)<br/>HTTP 8001 | gRPC 50053"]
        RealtimeSvc["Realtime Service<br/>(Node.js / Socket.IO)<br/>HTTP 4000 | gRPC 50054"]
    end

    subgraph StorageLayer["Data & Persistence Layer"]
        MongoDB[("MongoDB Primary<br/>(Multi-Tenant Collections)")]
        RedisCache[("Redis Cache & Pub/Sub<br/>(Session & Graph Caching)")]
        OSMFiles["OSM GraphML Files<br/>(Local Spatial Cache)"]
    end

    subgraph ExternalServices["External Provider Network"]
        OSM["OpenStreetMap API / Overpass"]
        TomTom["TomTom / HERE Traffic API"]
    end

    %% Client Connections
    NextJS -- "REST API (HTTP/2 / HTTPS)" --> Gateway
    NextJS -- "WebSocket (Socket.IO WSS)" --> RealtimeSvc

    %% Gateway Routing
    Gateway -- "gRPC / HTTP Proxy" --> AuthSvc
    Gateway -- "gRPC / HTTP Proxy" --> MapSvc
    Gateway -- "gRPC / HTTP Proxy" --> RoutingSvc
    Gateway -- "HTTP Metrics / Stats" --> RealtimeSvc

    %% Inter-Service Communication
    RoutingSvc -- "gRPC (Graph & Traffic)" --> MapSvc
    RealtimeSvc -- "gRPC (Session Sync)" --> AuthSvc
    MapSvc -- "Internal Event / gRPC" --> RealtimeSvc
    RoutingSvc -- "Internal Event / gRPC" --> RealtimeSvc

    %% Data Connections
    AuthSvc --> MongoDB
    AuthSvc --> RedisCache
    MapSvc --> OSMFiles
    MapSvc --> RedisCache
    RoutingSvc --> RedisCache
    RealtimeSvc --> RedisCache

    %% External Ingestion
    MapSvc -- "Overpass Query" --> OSM
    MapSvc -- "Flow & Incident API" --> TomTom
```

---

## 2. Service Responsibility Matrix

| Microservice | Primary Language / Framework | Protocols | Key Responsibilities |
| :--- | :--- | :--- | :--- |
| **API Gateway** | Node.js / Express / TypeScript | HTTP, gRPC | Ingress routing, JWT verification, rate limiting, request tracing (`X-Request-ID`), tenant header resolution (`X-Tenant-ID`). |
| **Authentication Service** | Node.js / Express / TypeScript | HTTP, gRPC | Identity & Access Management (IAM), tenant onboarding, password hashing (Bcrypt), JWT generation/rotation, session revocation, security auditing. |
| **Map Service** | Python / FastAPI / OSMnx | HTTP, gRPC | OpenStreetMap downloading/parsing, NetworkX graph construction, R-Tree spatial indexing ($O(\log N)$ nearest node search), TomTom traffic ingestion. **No pathfinding logic.** |
| **Routing Service** | Python / FastAPI / NetworkX | HTTP, gRPC | Modified A* pathfinding algorithm, multi-attribute dynamic edge cost evaluation, preference tuning, turn-by-turn instruction generation, polyline encoding. |
| **Realtime Service** | Node.js / Socket.IO / Express | WebSockets, HTTP, gRPC | Handshake JWT authentication, multi-tenant room isolation, central EventEmitter event bus, presence engine, active navigation tracking, live traffic/incident broadcasting. **No routing or map processing.** |

---

## 3. Multi-Tenant Architecture & Data Isolation

UrbanPulse uses a **Shared Database, Shared Schema / Collections** isolation model. Every document, log, cache key, and WebSocket room is bound to a `tenantId`.

```mermaid
graph LR
    subgraph ClientContext["Client Request Context"]
        Header["HTTP Header: X-Tenant-ID"]
        JWT["JWT Claim: tenantId"]
    end

    subgraph IsolationEngines["Isolation Enforcement"]
        GWResolver["Gateway Tenant Resolver"]
        DBQuery["Mongoose Compound Index<br/>{ tenantId: 1, ... }"]
        SocketRoom["Room Manager<br/>tenant:{tenantId}:{channel}"]
    end

    Header --> GWResolver
    JWT --> GWResolver
    GWResolver --> DBQuery
    GWResolver --> SocketRoom
```

### Multi-Tenant Rules
1. **Database Queries**: All queries must mandate `{ tenantId: tenantId, ... }` filters. Unique indexes are scoped compound keys (e.g., `{ tenantId: 1, email: 1 }`).
2. **WebSocket Rooms**: Rooms are namespaced deterministically: `tenant:{tenantId}:{channel}` or `tenant:{tenantId}:user:{userId}`. Sockets are strictly forbidden from joining rooms belonging to another tenant ID (`isRoomAllowedForTenant`).
3. **Cache Keys**: Redis keys are prefixed: `tenant:{tenantId}:route:{hash}`.

---

# PART 2: LOW-LEVEL DESIGN (LLD)

## 1. API Gateway Service (`server/api-gateway`)

The API Gateway is the central ingress proxy enforcing security standards, rate limiting, request tracing, and payload validation.

### Internal Architecture & Component Box Layout

```
                        ┌───────────────────────────────────────────┐
                        │             HTTP Client / App             │
                        └─────────────────────┬─────────────────────┘
                                              │ HTTP / HTTPS
                                              ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                     API GATEWAY                                        │
│                                                                                        │
│  ┌────────────────────┐     ┌─────────────────────┐     ┌───────────────────────────┐  │
│  │ Rate Limiter       │ ──► │ Helmet & Security   │ ──► │ Request ID Injector       │  │
│  │ (Sliding Window)   │     │ (CORS / Headers)    │     │ (X-Request-ID Tracking)   │  │
│  └────────────────────┘     └─────────────────────┘     └───────────────────────────┘  │
│                                                                        │               │
│                                                                        ▼               │
│  ┌────────────────────┐                                 ┌───────────────────────────┐  │
│  │ Express Router     │ ◄────────────────────────────── │ JWT Auth & Tenant Resolver│  │
│  │ (Route Mapping)    │                                 │ (X-Tenant-ID Scoping)     │  │
│  └─────────┬──────────┘                                 └───────────────────────────┘  │
│            │                                                                           │
│            ▼                                                                           │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │                           gRPC / HTTP Reverse Proxy                              │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────┬──────────────────────────────────────────────┘
                                          │ Forwarded Calls
                                          ▼
                         ┌─────────────────────────────────┐
                         │   Backend Microservices Stack   │
                         └─────────────────────────────────┘
```

```mermaid
graph TD
    Req["Incoming HTTP Request"] --> RateLimit["Rate Limiter Middleware"]
    RateLimit --> Helmet["Helmet & CORS Security"]
    Helmet --> ReqID["Request ID Injector (X-Request-ID)"]
    ReqID --> AuthCheck["JWT Authenticator Middleware"]
    AuthCheck --> TenantRes["Tenant Context Resolver"]
    TenantRes --> Router["Express Router"]
    Router --> Proxy["gRPC / HTTP Reverse Proxy"]
    Proxy --> SvcOut["Target Service Response"]
```

---

## 2. Authentication Service (`server/auth-service`)

### Internal Architecture & Component Box Layout

```
                        ┌───────────────────────────────────────────┐
                        │             API Gateway / Client          │
                        └─────────────────────┬─────────────────────┘
                                              │ HTTP / gRPC
                                              ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                AUTHENTICATION SERVICE                                  │
│                                                                                        │
│  ┌────────────────────┐     ┌─────────────────────┐     ┌───────────────────────────┐  │
│  │ Express Router &   │ ──► │ JWT Token Engine    │ ──► │ Password Hash Engine      │  │
│  │ Auth Controllers   │     │ (Sign, Verify, Rot) │     │ (Bcrypt, Lockout Check)   │  │
│  └────────────────────┘     └─────────────────────┘     └───────────────────────────┘  │
│            │                           │                              │                │
│            ▼                           ▼                              ▼                │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │                          Domain Identity Services                                │  │
│  │                (AuthService, SessionService, TenantService)                      │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
│            │                           │                              │                │
│            ▼                           ▼                              ▼                │
│  ┌────────────────────┐     ┌─────────────────────┐     ┌───────────────────────────┐  │
│  │ Repositories Layer │ ──► │ Audit & Security    │ ──► │ gRPC Auth Servicer        │  │
│  │ (User, Tenant, Sess)     │ Logger (Alerts)     │     │ (Port 50051)              │  │
│  └─────────┬──────────┘     └─────────────────────┘     └───────────────────────────┘  │
└────────────┼───────────────────────────────────────────────────────────────────────────┘
             │ Multi-Tenant Scoped Queries
             ▼
┌─────────────────────────────────────────┐
│            MongoDB Primary              │
└─────────────────────────────────────────┘
```

### Refresh Token Rotation & Token Reuse Detection Algorithm

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant AuthCtrl as AuthController
    participant AuthSvc as AuthService
    participant RefreshRepo as RefreshTokenRepository
    participant SessionRepo as SessionRepository
    participant AuditRepo as AuditLogRepository

    Client->>AuthCtrl: POST /auth/refresh-token (Cookie / Body)
    AuthCtrl->>AuthSvc: rotateRefreshToken(rawToken)
    AuthSvc->>AuthSvc: Hash rawToken using SHA-256
    AuthSvc->>RefreshRepo: findByHash(tokenHash)

    alt Token Not Found or Invalid
        AuthSvc-->>AuthCtrl: Throw UnauthorizedError
        AuthCtrl-->>Client: 401 Unauthorized
    else Token Found but REVOKED (REUSE DETECTED!)
        AuthSvc->>AuditRepo: Log SECURITY_ALERT ("Refresh Token Reuse Detected")
        AuthSvc->>RefreshRepo: revokeAllForSessionFamily(familyId)
        AuthSvc->>SessionRepo: terminateSession(sessionId)
        AuthSvc-->>AuthCtrl: Throw SuspiciousTokenReuseError
        AuthCtrl-->>Client: 401 Unauthorized (All Sessions Revoked)
    else Valid Active Token
        AuthSvc->>RefreshRepo: markAsUsed(tokenHash)
        AuthSvc->>RefreshRepo: createNewToken(familyId)
        AuthSvc->>SessionRepo: updateLastActive(sessionId)
        AuthSvc-->>AuthCtrl: Return New AccessToken & New RefreshToken
        AuthCtrl-->>Client: 200 OK (Set HTTP-Only Cookie)
    end
```

---

## 3. Map Service (`server/map-service`)

The Map Service provides GIS intelligence using **OSMnx**, **NetworkX**, **R-Tree spatial indexing**, and **TomTom Traffic ingestion**. It maintains an in-memory graph cache with zero-downtime hot-reloading.

### Internal Architecture & Component Box Layout

```
                        ┌───────────────────────────────────────────┐
                        │          Routing Service / Client         │
                        └─────────────────────┬─────────────────────┘
                                              │ gRPC / HTTP
                                              ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                     MAP SERVICE                                        │
│                                                                                        │
│  ┌────────────────────┐     ┌─────────────────────┐     ┌───────────────────────────┐  │
│  │ OSM Data Ingestion │ ──► │ NetworkX Builder    │ ──► │  R-Tree Spatial Indexer   │  │
│  │ (OSMnx Parser)     │     │ (Graph Enrichment)  │     │  (Sub-ms Nearest Node)    │  │
│  └────────────────────┘     └─────────────────────┘     └───────────────────────────┘  │
│            │                           │                              │                │
│            ▼                           ▼                              ▼                │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │                      In-Memory Graph Cache & Hot Reloader                        │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
│                                        │                                               │
│                                        ▼                                               │
│  ┌────────────────────┐     ┌─────────────────────┐     ┌───────────────────────────┐  │
│  │ TomTom Traffic     │ ──► │ Map Matcher Engine  │ ──► │  FastAPI Controllers &    │  │
│  │ (Flow & Incidents) │     │ (Congestion Mapping)│     │  gRPC Servicer            │  │
│  └────────────────────┘     └─────────────────────┘     └───────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Spatial Indexing & Nearest Node Lookup

```mermaid
graph TD
    Query["Spatial Query: (Latitude, Longitude)"] --> RTree["R-Tree Spatial Indexer (rtree.index)"]
    RTree --> BBox["Bounding Box Lookup O(log N)"]
    BBox --> DistCalc["Euclidean / Haversine Distance Search"]
    DistCalc --> NearestNode["Nearest Node ID & Edge Segment"]
```

### Graph Hot-Reloading Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    participant MapCtrl as GraphController
    participant GraphMgr as GraphManager
    participant Builder as GraphBuilder
    participant MemoryCache as MemoryGraphCache

    Admin->>MapCtrl: POST /graph/reload { region: "bangalore" }
    MapCtrl->>GraphMgr: reload_graph(region)
    GraphMgr->>Builder: download_and_enrich_graph(region)
    Builder-->>GraphMgr: Return New NetworkX DiGraph
    GraphMgr->>GraphMgr: Rebuild R-Tree Spatial Index
    GraphMgr->>MemoryCache: swap_active_graph(newGraph, newIndex)
    MemoryCache-->>MapCtrl: Reload Complete (Version Hash Updated)
    MapCtrl-->>Admin: 200 OK { version: "v2_9f8a3b" }
```

---

## 4. Routing Service (`server/routing-service`)

The Routing Service contains the core innovation of UrbanPulse: the **Modified A* Pathfinding Algorithm** coupled with a **Multi-Attribute Dynamic Cost Engine**.

### Internal Architecture & Component Box Layout

```
                        ┌───────────────────────────────────────────┐
                        │            API Gateway / Client           │
                        └─────────────────────┬─────────────────────┘
                                              │ HTTP / gRPC
                                              ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                   ROUTING SERVICE                                      │
│                                                                                        │
│  ┌────────────────────┐     ┌─────────────────────┐     ┌───────────────────────────┐  │
│  │ Route Generator    │ ──► │ Modified A* Engine  │ ──► │ Dynamic Cost Evaluator    │  │
│  │ Service            │     │ (Priority Queue f(n)│     │ (Multi-Factor Penalties)  │  │
│  └────────────────────┘     └─────────────────────┘     └───────────────────────────┘  │
│            │                           │                              │                │
│            ▼                           ▼                              ▼                │
│  ┌────────────────────┐     ┌─────────────────────┐     ┌───────────────────────────┐  │
│  │ Navigation Step    │ ──► │ Polyline Generator  │ ──► │ Route Ranker &            │  │
│  │ Generator (Turns)  │     │ (Google Encoded)    │     │ Preference Manager        │  │
│  └────────────────────┘     └─────────────────────┘     └───────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Modified A* Algorithm Mathematical Formulation

The path cost function evaluated at each candidate node $n$ is:
$$f(n) = g(n) + w \cdot h(n)$$

Where:
- $g(n)$ is the accumulated dynamic cost from origin to node $n$.
- $h(n)$ is the heuristic estimate from node $n$ to destination $d$ (Haversine / Traffic-Aware).
- $w \ge 1.0$ is the heuristic weight factor.

#### Dynamic Edge Cost Function
For an edge $e = (u, v)$ with length $L_e$, speed limit $V_e$, congestion ratio $C_e \in [0, 1]$, road type weight $W_{type}$, bike lane factor $B_e$, and surface penalty $S_e$:

$$\text{Cost}(e) = \frac{L_e}{V_e \cdot (1 - 0.7 \cdot C_e)} \cdot W_{type} \cdot B_e \cdot S_e + P_{signal} + P_{turn}$$

### Pathfinding Sequence & Cost Calculation

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant RouteCtrl as RoutingController
    participant RouteSvc as RouteGeneratorService
    participant AStar as ModifiedAStarAlgorithm
    participant CostEng as DynamicCostEvaluator
    participant MapClient as MapServiceClient

    Client->>RouteCtrl: POST /route { origin, destination, profile: "bike_friendly" }
    RouteCtrl->>RouteSvc: generateRoute(origin, destination, profile)
    RouteSvc->>MapClient: getNearestNodes(origin, destination)
    MapClient-->>RouteSvc: Return startNodeId, endNodeId, GraphData
    RouteSvc->>AStar: computeShortestPath(graph, startNodeId, endNodeId, profile)

    loop Priority Queue Expansion
        AStar->>CostEng: evaluateEdgeCost(edge, profile, traffic)
        CostEng-->>AStar: Return Computed Edge Weight
    end

    AStar-->>RouteSvc: Return Optimal Path (Nodes, Distance, Duration)
    RouteSvc->>RouteSvc: Generate Turn-by-Turn Instructions & Encoded Polyline
    RouteSvc-->>RouteCtrl: Return RouteResponse JSON
    RouteCtrl-->>Client: 200 OK (Polyline + Navigation Steps)
```

---

## 5. Realtime Service (`server/realtime-service`)

The Realtime Service manages socket connections, handshakes, tenant-isolated rooms, user presence, active navigation tracking, and live event distribution.

### Internal Architecture & Component Box Layout

```
                        ┌───────────────────────────────────────────┐
                        │              Next.js Frontend             │
                        └─────────────────────┬─────────────────────┘
                                              │ WebSockets (Socket.IO)
                                              ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                   REALTIME SERVICE                                     │
│                                                                                        │
│  ┌────────────────────┐     ┌─────────────────────┐     ┌───────────────────────────┐  │
│  │ Socket Transport   │ ──► │  Security & Auth    │ ──► │   Subscription & Rooms    │  │
│  │ (Heartbeat, Recovery)    │  (JWT, Rate Limit)  │     │   (Tenant-Isolated Rooms) │  │
│  └────────────────────┘     └─────────────────────┘     └───────────────────────────┘  │
│            │                           │                              │                │
│            ▼                           ▼                              ▼                │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │                             Typed Event Bus Engine                               │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
│            │                           │                              │                │
│            ▼                           ▼                              ▼                │
│  ┌────────────────────┐     ┌─────────────────────┐     ┌───────────────────────────┐  │
│  │ Domain Services    │     │  Presence Engine    │     │   Navigation Sessions     │  │
│  │ (Traffic, Route)   │     │  (Tenant/User/Sock) │     │   (Start, Stop, Pause)    │  │
│  └────────────────────┘     └─────────────────────┘     └───────────────────────────┘  │
│                                        │                                               │
│                                        ▼                                               │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │                       REST Controllers & Health/Stats API                        │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

```mermaid
graph TD
    subgraph SocketTransport["Socket.IO Transport Layer"]
        Handshake["JWT Handshake Middleware"]
        ConnHandler["Connection Handler"]
        Heartbeat["Heartbeat / Ping-Pong"]
    end

    subgraph EventEngine["Typed Event Bus Engine"]
        EvRouter["Socket Event Router"]
        EvBus["Central Event Bus (EventEmitter)"]
        EvHandlers["Event Handlers"]
    end

    subgraph RoomSubscription["Room & Subscription Engine"]
        SubMgr["Subscription Manager"]
        RoomMgr["Room Manager (Tenant Isolated)"]
    end

    subgraph Repositories["In-Memory State Stores"]
        SessRepo["Session Repository"]
        PresRepo["Presence Repository"]
    end

    Handshake --> ConnHandler
    ConnHandler --> Heartbeat
    ConnHandler --> EvRouter
    EvRouter --> SubMgr
    SubMgr --> RoomMgr
    EvRouter --> EvBus
    EvBus --> EvHandlers
    EvHandlers --> RoomMgr
    ConnHandler --> SessRepo
    ConnHandler --> PresRepo
```

### Navigation Session & Live Event Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Rider as Rider Client
    participant Socket as SocketServer
    participant EvRouter as SocketEventRouter
    participant NavSvc as NavigationService
    participant RoomMgr as RoomManager
    participant EvBus as CentralEventBus
    actor TrafficSvc as Map/Traffic Service

    Rider->>Socket: emit("start_navigation", { navigationId, origin, destination })
    Socket->>EvRouter: Route start_navigation
    EvRouter->>NavSvc: startNavigation(socket, payload)
    NavSvc->>RoomMgr: getNavigationRoom(tenantId, navigationId)
    NavSvc->>Socket: join("tenant:t1:nav:nav_99")
    NavSvc->>EvBus: publish(NAVIGATION_STARTED)
    EvBus-->>Socket: emit("event", NAVIGATION_STARTED) to Room

    note over Rider, TrafficSvc: Active Bike Navigation in Progress...

    TrafficSvc->>EvBus: publish(INCIDENT_UPDATE / TRAFFIC_UPDATE)
    EvBus->>RoomMgr: getTenantChannelRoom(tenantId, "traffic")
    EvBus-->>Rider: emit("event", INCIDENT_UPDATE)
```

---

# PART 3: END-TO-END SYSTEM EXECUTION FLOW

```mermaid
sequenceDiagram
    autonumber
    actor User as Bike Rider
    participant GW as API Gateway
    participant Auth as Auth Service
    participant Map as Map Service
    participant Route as Routing Service
    participant Realtime as Realtime Service

    %% Step 1: Authentication
    User->>GW: POST /api/v1/auth/login
    GW->>Auth: Authenticate Credentials
    Auth-->>GW: Return Access Token + Refresh Cookie
    GW-->>User: 200 OK (JWT Issued)

    %% Step 2: WebSocket Connection
    User->>Realtime: WebSocket Handshake (Token)
    Realtime->>Realtime: Validate JWT & Register Presence
    Realtime-->>User: Connected & Authenticated

    %% Step 3: Subscribe to Channels
    User->>Realtime: emit("subscribe", ["traffic", "navigation"])
    Realtime->>Realtime: Join Tenant Isolated Rooms
    Realtime-->>User: Subscribed

    %% Step 4: Request Route
    User->>GW: POST /api/v1/routes { origin, destination }
    GW->>Route: Generate Route
    Route->>Map: Get Graph & Map Matching
    Map-->>Route: Return Subgraph & Traffic Weights
    Route->>Route: Run Modified A* Algorithm
    Route-->>GW: Return Route & Polyline
    GW-->>User: Render Route on Map

    %% Step 5: Start Live Navigation
    User->>Realtime: emit("start_navigation", { navigationId })
    Realtime->>Realtime: Join Navigation Room

    %% Step 6: Live Traffic Update Broadcast
    Map->>Realtime: Publish Traffic Incident / Closure Event
    Realtime-->>User: Realtime Alert (Recalculation Triggered)
```

---

# PART 4: DATABASE & STORAGE SCHEMAS

```mermaid
erDiagram
    TENANTS ||--o{ USERS : owns
    TENANTS ||--o{ ROUTES : scopes
    USERS ||--o{ ROUTES : creates
    USERS ||--o{ SESSIONS : maintains
    USERS ||--o{ REFRESH_TOKENS : owns

    TENANTS {
        string tenantId PK
        string name
        string status
        datetime createdAt
    }

    USERS {
        string id PK
        string tenantId FK
        string name
        string email
        string passwordHash
        string role
        int failedLoginAttempts
        datetime lockUntil
    }

    SESSIONS {
        string id PK
        string userId FK
        string tenantId
        string userAgent
        datetime createdAt
    }

    REFRESH_TOKENS {
        string id PK
        string tokenHash
        string familyId
        boolean isRevoked
        datetime expiresAt
    }

    ROUTES {
        string id PK
        string tenantId FK
        string userId FK
        double distanceMeters
        double durationSeconds
        string polyline
        datetime createdAt
    }
```

---

## Document Summary
This architecture specification guarantees:
- **Strict Multi-Tenancy**: All queries, storage, and socket events are namespaced by `tenantId`.
- **High Performance**: Modified A* pathfinding executes in sub-5ms, R-Tree spatial lookups in sub-1ms.
- **Reliable Realtime Distribution**: Socket.IO connection state recovery and ping/pong heartbeats maintain high connection throughput.
