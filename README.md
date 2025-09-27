<p align="center">
  <img src="assets/logo.png" alt="Secure नेत्र Logo" width="500" />
</p>


**Harden the Grid: Cyber Defense for CCTV Infrastructure**  

Secure नेत्र is a **cyber-secured NVR/SIEM platform** designed to enhance the cybersecurity of networked CCTV systems. The project provides tools, simulations, and dashboards to detect, prevent, and respond to cyber threats targeting CCTV infrastructure.

---

## 🛡️ Background

Networked CCTV systems are increasingly targeted by cyberattacks. Vulnerabilities can lead to privacy breaches, operational disruptions, or larger enterprise risks. **Secure नेत्र** addresses these risks through advanced cybersecurity layers and real-time threat management.

---

## 🎯 Objectives

- **Secure Transmission**: VPN, TLS, DTLS encryption for camera and server communications.  
- **Intrusion Detection & Prevention**: IDS/IPS to monitor and block malicious activity.  
- **Access Control**: Role-Based Access Control (RBAC), Multi-Factor Authentication (MFA), and secure firmware updates.  
- **Zero Trust Architecture**: Threat intelligence integration for proactive defense.  

---

## 📌 Key Features

- Real-time **alerts and notifications** for suspicious activity.  
- **Camera health monitoring** and analytics dashboards.  
- **Threat intelligence feeds** integrated with enterprise attack data.  
- **Attack simulations** and mock test environments.  
- **Deployment scripts** for rapid setup in labs or enterprise environments.  

---

## 🏗️ Project Structure

```

Cyber-Challenge-CCTV-Cyber-Warriors/
├── backend/                 # Node.js backend services
├── frontend/                # React dashboard and UI
├── mediamtx/                # Media server and test video files
├── package-lock.json
├── yarn.lock
└── README.md

````

**Backend:** Handles authentication, camera management, IDS/IPS, alerts, reports, geofencing, and threat intelligence services.  

**Frontend:** Interactive dashboards, camera viewers, incident response panels, analytics, and user management.  

**Media Server:** Simulated CCTV feeds using `mediamtx` for testing.  

---

## ⚙️ Tools & Frameworks

- **Backend**: Node.js, Express, FFmpeg  
- **Frontend**: React, Material UI, Chart.js  
- **Security**: IDS/IPS, VPN, TLS, RBAC, MFA  
- **Testing**: Simulated attack scenarios, mock networks  

---

## 🧪 Sample Test Environment

- Mock attack scripts simulate real-world threats.  
- Camera feeds and system logs to verify alerting and defense mechanisms.  
- Interactive dashboards to monitor threats in real time.  

---

## 📂 Deliverables

1. Fully functional GitHub repository with **IDS/firewall/auth tools**.  
2. Deployment scripts for backend and frontend services.  
3. Demo video showcasing real-time response and monitoring.  
4. Pitch deck highlighting:  
   - Risks addressed  
   - Technical solutions  
   - Real-time threat detection  
   - Scalability and modularity  

---

## 🚀 Installation & Setup

### Backend
```bash
cd backend
cp .env_template .env
npm install
node server.js
````

### Frontend

```bash
cd frontend
cp .envtemplate .env
npm install
npm start
```

### Media Server

```bash
cd mediamtx
./mediamtx.exe mediamtx.yml
```

---

## 🔗 References

* Ian Sommerville, *Software Engineering*
* IEEE Software Engineering Standards
* RBI/PCI DSS cybersecurity guidelines for networked devices

---

## 📹 Demo

A demo video (max 5 minutes) showing the real-time monitoring, alerting, and response of Secure नेत्र is available in the `demo` folder.

---

## ⚖️ License

This project is released under the MIT License. See [LICENSE.md](frontend/LICENSE.md) for details.

---

## 👥 Contributors

* **Team Cyber Warriors**
* **Technical Leader:** Kayaan Billimoria
* **Technical Members:** Kushagra Tiwari, Shamlaan Sayyed



