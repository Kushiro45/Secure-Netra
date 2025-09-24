<p align="center">
<h1 align="center">Harden the Grid - Development README</h1>
</p>

    Status: 🚧 In Active Development 🚧

Project Overview
```
This is the repository for our hackathon project, "Harden the Grid: Cyber Defense for CCTV Infrastructure."

The goal is to build a centralized security platform for monitoring and protecting networked CCTV systems. We are implementing a defense-in-depth strategy that includes real-time threat detection, automated response, and secure access control, all managed through a user-friendly dashboard.
System Architecture

The project is built on a simple, decoupled architecture:

    /backend: A Node.js/Express API that serves as the core of the system. It handles all security logic, user authentication, intrusion detection, and logging.

    /frontend: A React single-page application that provides the user interface. This is the dashboard where admins can view alerts, manage cameras, and monitor system health.

    /mediamtx: A standalone media server that ingests RTSP streams from IP cameras and restream them securely to the frontend.

Tech Stack

    Backend: Node.js, Express.js

    Frontend: React.js, Material-UI (MUI)

    Media Streaming: MediaMTX

    Data Storage: Flat JSON files (acting as a mock database for rapid development).

Key Dev Notes

    Default Admin Login: admin@example.com / password (see backend/users.json).

    Configuration: Camera stream sources are configured in mediamtx/mediamtx.yml.

    Mock Database: All data is stored in .json files in the /backend directory. You can edit these directly to reset or modify application state.

