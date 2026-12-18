
# TransGuard – Intelligent Transformer Monitoring System

TransGuard is a web-based transformer monitoring platform designed to visualize transformer operating parameters, monitor protection indicators, identify abnormal conditions, and support preventive maintenance.

## Features

- Transformer oil and winding temperature monitoring
- Oil level and load current monitoring
- Three-phase R/Y/B voltage and current monitoring
- Active power, apparent power, and power factor
- Protection indicators:
  - Buchholz relay
  - OLTC pressure
  - Tank pressure
  - Oil surge relay
  - Cooling system
- Substation door and noise monitoring
- Rule-based warning and critical alerts
- Transformer analytics and maintenance insights
- Real-time dashboard updates using Socket.IO

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- Socket.IO Client

### Backend
- Node.js
- Express.js
- Socket.IO
- JavaScript

## Project Structure

```text
TransGuard/
├── backend/
│   ├── src/
│   │   ├── main.js
│   │   ├── routes/
│   │   └── services/
│   └── test-alerts.js
├── frontend/
│   └── src/
└── README.md
```

## Getting Started

### 1. Start the Backend

```bash
cd backend
npm install
npm start
```

Backend runs at:

http://localhost:5000

### 2. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend status |
| GET | `/api/sensors` | Latest transformer readings |
| GET | `/api/sensors/history` | Sensor reading history |
| GET | `/api/predict` | Rule-based condition analysis |

## Testing

Run backend alert tests:

```bash
cd backend
npm test
```

Build the frontend:

```bash
cd frontend
npm run build
```

## Current Implementation Status

**Important:** The current version operates in simulation mode.

- Sensor readings are simulated by the backend.
- Alerts use illustrative, rule-based thresholds.
- No physical transformer sensors or hardware are connected.
- The system does not currently use a trained transformer fault-prediction model.

Actual deployment requires suitable sensors, electrical isolation, calibration, protection engineering, and safety validation.

## Project

**TransGuard – Intelligent Transformer Monitoring System**
