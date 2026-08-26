# UrbanPulse - Component Startup & Connection Guide

This guide provides step-by-step instructions on how to start all client and backend microservice components of **UrbanPulse** and verify their connection.

---

## 1. System Architecture & Service Port Summary

UrbanPulse is built using a **Microservices Architecture**. The components and their configured default ports are:

| Component | Directory | Language / Framework | Default Port | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend Client** | `./client` | Next.js 16 (React 19, TypeScript) | `3000` | User Interface, Interactive Maps & Dashboards |
| **API Gateway** | `./server/api-gateway` | Express / Node.js (TypeScript) | `5000` | Main API entrypoint, Auth & Proxy routing |
| **Auth Service** | `./server/auth-service` | Express / Node.js (TypeScript) | `5001` | Multi-tenant Auth, JWT & User management |
| **Map Service** | `./server/map-service` | Python 3 (FastAPI) | `8000` | OSM Network Graph & TomTom Traffic integration |
| **Routing Service** | `./server/routing-service` | Python 3 (FastAPI) | `8002` | Bike Routing Algorithms (A*, Dijkstra) |
| **Realtime Service** | `./server/realtime-service` | Node.js (Socket.io) | `4000` | Live WebSocket updates & GPS tracking |

---

## 2. Environment Verification (`.env` Setup)

Ensure your `.env` files are configured in the respective folders:

### Client `.env` (`./client/.env`)
```env
NEXT_PUBLIC_API_GATEWAY_URL=http://localhost:5000
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
```

### API Gateway `.env` (`./server/api-gateway/.env`)
```env
PORT=5000
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
```

---

## 3. Step-by-Step Commands to Start All Components

To run the complete system, open separate terminal windows for each component:

### Terminal 1: API Gateway (Backend Primary)
```powershell
cd "C:\Web Development\UrbanPulse\server\api-gateway"
npm run dev
```

### Terminal 2: Auth Service (Backend Auth)
```powershell
cd "C:\Web Development\UrbanPulse\server\auth-service"
npm run dev
```

### Terminal 3: Realtime Service (Sockets)
```powershell
cd "C:\Web Development\UrbanPulse\server\realtime-service"
npm run dev
```

### Terminal 4: Map Service (Python FastAPI)
```powershell
cd "C:\Web Development\UrbanPulse\server\map-service"
# Activate virtual environment if configured:
# .\.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --port 8000 --reload
```

### Terminal 5: Routing Service (Python FastAPI)
```powershell
cd "C:\Web Development\UrbanPulse\server\routing-service"
.\.venv\Scripts\python.exe -m uvicorn main:app --port 8002 --reload
```

### Terminal 6: Frontend Client
```powershell
cd "C:\Web Development\UrbanPulse\client"
npm run dev
```

> **Client URL:** [http://localhost:3000](http://localhost:3000)  
> **API Gateway URL:** [http://localhost:5000](http://localhost:5000)

---

## 4. How to Verify Frontend & Backend Connection

1. Start **API Gateway** (`http://localhost:5000`) and **Frontend Client** (`http://localhost:3000`).
2. Open your browser to `http://localhost:3000`.
3. Open **Developer Tools** (`F12`) and select the **Network** tab.
4. Interact with the application (e.g. register/login or view map metrics).
5. Confirm that outgoing requests target `http://localhost:5000/api/v1/...` and return status **`200 OK`**.
6. Check the **Console** tab to verify there are no `CORS` or `net::ERR_CONNECTION_REFUSED` errors.
