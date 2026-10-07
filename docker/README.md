# UrbanPulse Docker Deployment & Orchestration Guide

UrbanPulse is containerized using Docker and Docker Compose for production reliability, seamless local development, and microservice orchestration.

---

## 1. Quick Start (Database & Cache Only)

As detailed in the installation guide, you can start **MongoDB 7.0** and **Redis 7.0** in the background with a single command from the project root:

```bash
docker compose up -d mongodb redis
```

or simply:

```bash
docker compose up -d
```

### Verification
Check running containers:
```bash
docker ps
```
You should see:
- `urbanpulse-mongo` listening on `0.0.0.0:27017`
- `urbanpulse-redis` listening on `0.0.0.0:6379`

---

## 2. Full Microservice Ecosystem Orchestration

To build and run all 6 UrbanPulse services (Client, API Gateway, Auth Service, Realtime Service, Map Service, Routing Service) alongside MongoDB and Redis:

```bash
docker compose --profile full up -d --build
```

---

## 3. Services & Exposed Ports

| Service | Container Name | Port Mapping | Protocol / Tech |
|---|---|---|---|
| **MongoDB** | `urbanpulse-mongo` | `27017:27017` | NoSQL Storage |
| **Redis** | `urbanpulse-redis` | `6379:6379` | In-Memory Cache |
| **Client** | `urbanpulse-client` | `3000:3000` | Next.js 16 |
| **API Gateway** | `urbanpulse-api-gateway` | `5000:5000` | Express / Node.js |
| **Auth Service** | `urbanpulse-auth-service` | `5001:5001`, `50051:50051` | Node.js / gRPC |
| **Realtime Service** | `urbanpulse-realtime-service` | `4000:4000`, `50054:50054` | Socket.IO / gRPC |
| **Map Service** | `urbanpulse-map-service` | `8001:8000`, `50053:50053` | FastAPI / OSMnx / gRPC |
| **Routing Service** | `urbanpulse-routing-service` | `8002:8002`, `50052:50052` | FastAPI / Modified A* / gRPC |

---

## 4. Useful Commands

- **Stop containers**: `docker compose down`
- **View logs**: `docker compose logs -f`
- **Restart a specific service**: `docker compose restart map-service`
