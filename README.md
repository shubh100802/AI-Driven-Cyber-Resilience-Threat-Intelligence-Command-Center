# SentinelAI

🛡️ **AI-Driven Cyber Resilience & Threat Intelligence Command Center**

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Version](https://img.shields.io/badge/Version-1.0.0-emerald.svg)
![Status](https://img.shields.io/badge/Status-Active-blue.svg)
![Tech Stack](https://img.shields.io/badge/Stack-MERN-darkblue.svg)

---

## 📖 Project Overview

**SentinelAI** is an enterprise-grade cyber-resilience operations center designed to defend Critical National Infrastructure (CNI) assets against Advanced Persistent Threats (APTs) and coordinated network campaigns. By combining real-time logs ingestion, statistical baseline profiling, programmatic SOAR playbooks execution, and context-aware vulnerability prioritization, SentinelAI moves organizations from static, reactive response logs to active, automated cyber resilience.

### Why SentinelAI Exists
Modern critical infrastructure operates on highly heterogeneous networks, often containing legacy servers and open gateways. Signature-based firewalls fail to catch "low-and-slow" lateral compromises. SentinelAI provides security teams with a unified command interface that:
* Detects complex telemetry anomalies by scoring deviations from historical user and subnet baselines.
* Automates containment playbooks (IP blocking, VM snapshotting, credential revocation) within seconds.
* Prioritizes vulnerability patching based on active threat campaign indexes and network topology visibility.
* Models threat path mitigation impacts dynamically on an interactive Digital Twin simulation.

---

## ⚡ Features

### 🌐 Cyber Resilience Digital Twin
* **Attack Path Visualizer**: Renders active lateral intrusion lines dynamically across CNI segments.
* **Security Controls Sandbox**: Toggle key controls (e.g. Enable MFA, Deploy IDS, Segment Subnet) and observe Risk Index drops in real-time.
* **Asset Telemetry Integration**: Interactively inspect details of individual servers (risk ratings, OS version, status).

### 🧠 Behavioural Anomaly Detection
* **Subsystem Baselines Dashboard**: Continuous meters tracking User Credentials failures, Host Telemetry scores, and Network Subnet flows.
* **Dynamic Deviation Scoring**: Live statistical scoring engine rating log ingestion parameters against moving averages.
* **Multi-Agent Profiler Logs**: Direct consensus reviews from User Baseline, Device Telemetry, and Subnet Flow agents.

### 🤖 Autonomous SOAR Orchestration
* **Playbook Timelines**: Detailed lists of actions (revoke credentials, isolate endpoint, create snapshot).
* **Hybrid Automation Gate**: Automatically executes playbooks for threats below a 50% blast radius; prompts analyst slide-to-confirm gates for high blast radius incidents.
* **Smooth Slider Physics**: Approval slider dynamically glides back to 0 if released before completion.
* **Firewall Configuration Output**: Programmatically appends block directives to `firewall.rules` on disk.

### 📊 Context-Aware Vulnerability Prioritization
* **Vulnerabilities Matrix**: Dynamic sorting of CVEs by Highest Risk, Fastest Fix, and Business Impact (downtime, citizen record risk).
* **AI Recommended Next Fix**: Highlights the highest-priority open CVE.
* **Live Alerts Feed**: Rolling WebSocket ticker alerting analysts of newly ingested CVEs.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Lucide Icons, CSS Custom Design |
| **Backend** | Node.js, Express, WebSocket (`ws`) |
| **Database** | MongoDB, Mongoose ORM |
| **AI Integration** | Gemini 1.5 Pro API |
| **Build Tools** | Vite Compiler, Concurrently dev server manager |

---

## 📸 Screenshots

### SOC Dashboard & Digital Twin
![SOC Dashboard and Digital Twin](screenshots/digital_twin_unmitigated.png)
*Caption: Main Operations Center interface detailing asset nodes topology mapping and proposed security toggles.*

### Behavioural Anomaly Analytics
![Threat Monitor Anomaly Dashboard](screenshots/behavioural_anomaly_detection.png)
*Caption: Threat Monitoring Center displaying subsystem baseline deviation gauges and multi-agent console logs.*

### SOAR Playbook Approval Gate
![SOAR Execution and Slider Approval](screenshots/soar_pending_approval.png)
*Caption: Incident response view showing human authorization slider gate and blast radius calculations.*

### Vulnerability Remediation Matrix
![Vulnerability Prioritization Matrix](screenshots/vulnerability_prioritization_matrix.png)
*Caption: CNI CVE prioritizer matrix showing citizen directory impact indicators and Next-Fix recommendations.*

---

## 📂 Project Structure

```text
├── backend/
│   ├── config/          # DB connections and in-memory mock repositories
│   ├── models/          # Mongoose database schemas (Asset, Incident, LogEvent, Vulnerability)
│   ├── routes/          # Express API route modules (assets, copilot, incidents, logs, vulnerabilities)
│   ├── services/        # Artificial intelligence prompt services (geminiService)
│   └── server.js        # Server entry point, MongoDB seeder, and WS server initialization
├── frontend/
│   ├── src/
│   │   ├── components/  # Login and Logout views
│   │   ├── pages/       # Layout screen modules (Dashboard, ThreatMonitor, AssetRisk, Vulnerability, SOAR)
│   │   ├── App.jsx      # Main router and WebSocket connection manager
│   │   └── index.css    # Custom Glassmorphism styling rules
│   └── vite.config.js   # Vite compilation parameters
├── screenshots/         # Layout verification snapshots
└── package.json         # Root workspace triggers
```

---

## 🚀 Installation & Setup

### Prerequisites
* **Node.js** (v18+ recommended)
* **MongoDB** (Running locally on default port 27017, or custom cluster connection URI)

### 1. Clone & Install
```bash
git clone https://github.com/shubham-raj-sharma/sentinel-ai.git
cd sentinel-ai
npm run install:all
```

### 2. Configure Environment
Create a `.env` file inside the `backend` directory using the variables documented in the [Environment Variables](#environment-variables) section below.

### 3. Start Development Servers
Run the workspace command from the root folder:
```bash
npm run dev
```
The client dashboard will open on `http://localhost:3000/` and connect to the backend server running on port `5000`.

---

## 🔑 Environment Variables

Create a `backend/.env` file with the following variables:

```ini
# Server Configuration
PORT=5000

# Database Configuration
MONGO_URI=mongodb://localhost:27017/sentinel-ai

# Gemini AI API Configuration
GEMINI_API_KEY=your_gemini_api_key_here
```

---

## 📊 Application Architecture

```mermaid
graph TD
    User[SOC Analyst Browser]
    Vite[Vite React Client]
    Express[Express Node Server]
    DB[(MongoDB)]
    Gemini[Gemini AI API]
    WS[WebSocket Broadcasts]

    User <-->|HTTPS / UI Interacts| Vite
    Vite <-->|REST Requests| Express
    Vite <-->|Event Stream| WS
    Express <-->|Read / Write| DB
    Express <-->|Attribution & Playbooks| Gemini
    Express -->|CVE Updates & Logs| WS
```

---

## 🔌 API Overview

| Method | Endpoint | Purpose | Auth |
| :---: | :--- | :--- | :---: |
| **GET** | `/api/assets` | Returns list of CNI asset nodes and risk metrics. | None |
| **GET** | `/api/incidents` | Returns active incidents, blast metrics, and status. | None |
| **POST** | `/api/incidents/:id/contain` | Executes manual playbook script container. | None |
| **GET** | `/api/logs` | Returns list of ingested telemetry logs. | None |
| **POST** | `/api/logs` | Ingests new syslog entry and runs anomaly baseline logic. | None |
| **POST** | `/api/logs/simulate` | Triggers brute force cyberattack log sequence. | None |
| **GET** | `/api/vulnerabilities` | Returns CVE prioritization queue list. | None |
| **POST** | `/api/vulnerabilities/simulate` | Ingests simulated CERT-In alert CVE. | None |
| **POST** | `/api/copilot/query` | Queries Security Copilot conversation using Gemini. | None |

---

## 🔒 Security

* **Context-Aware Fail-safes**: Local mathematical fallback filters ensure scoring functions work even if Gemini API endpoints rate-limit.
* **Fallback In-Memory Repositories**: Gracefully falls back to mock configurations if MongoDB experiences downtime.
* **Input Sanitization**: Telemetry parameters are checked for invalid formats to prevent injection.

---

## 🤝 Contributing

Contributions are welcome! Follow these steps:
1. Fork the repository.
2. Create your feature branch (`git checkout -b feature/amazing-feature`).
3. Commit your changes (`git commit -m 'Add amazing feature'`).
4. Push to the branch (`git push origin feature/amazing-feature`).
5. Open a Pull Request.

---

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details (or add one to the root of the repository).

---

## 👤 Author

**Shubham Raj Sharma**
* **Role**: Full Stack Developer
* **GitHub**: [shubham-raj-sharma](https://github.com/shubh-raj)

---

## 🏆 Acknowledgements

* [Vite](https://vitejs.dev/) & [React](https://react.dev/)
* [Google Gemini AI](https://deepmind.google/technologies/gemini/)
* [Mongoose](https://mongoosejs.com/)
* [Lucide Icons](https://lucide.dev/)
