# 🚁 EcoDrone – Intelligent Drone Delivery Management System

### Web-Based Eco-Intelligent Drone Delivery System with Adaptive Route Optimization and Predictive Energy Management

EcoDrone is an intelligent web-based drone delivery management system designed to optimize delivery operations through automated drone assignment, route optimization, real-time delivery tracking, and predictive energy management.

The system aims to improve delivery efficiency, reduce unnecessary energy consumption, and provide smarter drone allocation based on delivery requirements and battery availability.

## 🚀 Key Features

- **User Authentication:** Secure user registration and login.
- **Drone Management:** View and manage available drones and their battery levels.
- **Delivery Management:** Create, manage, and track delivery requests.
- **Automatic Drone Assignment:** Assign suitable drones based on package weight, battery level, and maximum range.
- **Route Optimization:** Implement the A* pathfinding algorithm for optimized route planning.
- **Distance Calculation:** Use the Haversine formula to calculate geographical distances.
- **Predictive Energy Management:** Estimate energy consumption and monitor battery availability.
- **Battery Monitoring:** Identify low-battery and critical-battery conditions.
- **Delivery Tracking:** Monitor delivery progress through status updates.
- **Delivery Lifecycle:** Manage deliveries from pending to successful completion.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, HTML, CSS, JavaScript |
| Backend | Java, Spring Boot |
| Database | MySQL |
| API | REST APIs |
| Build Tool | Maven |
| Development Tools | VS Code, Git, GitHub |
| Algorithms | A*, Haversine Formula |

## 🏗️ System Architecture

The application follows a frontend-backend-database architecture.

1. **Frontend:** React provides the user interface for managing drones and deliveries.
2. **Backend:** Java Spring Boot handles business logic, drone assignment, route optimization, and energy calculations.
3. **Database:** MySQL stores user, drone, and delivery information.
4. **Communication:** REST APIs connect the frontend and backend.

## ⚙️ Core Algorithms

### 1. A* Pathfinding Algorithm
Used for finding optimized paths between locations while considering obstacles in the route.

### 2. Haversine Formula
Calculates the geographical distance between pickup and delivery coordinates using latitude and longitude.

### 3. Predictive Energy Management
Estimates the energy required for a delivery and checks drone battery availability before assignment.

### 4. Intelligent Drone Assignment
Selects suitable drones by evaluating package weight, delivery distance, maximum range, and available battery capacity.

## 📂 Project Structure

```text
DroneDeliverySystem/
│
├── EcoDroneBackend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   ├── pom.xml
│   └── mvnw
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── App.jsx
│   ├── public/
│   └── package.json
│
└── README.md
```

*Note: Adjust folder names above if your actual project structure differs.*

## 💻 Installation and Setup

### Prerequisites
- Java Development Kit (JDK)
- Node.js and npm
- MySQL Server
- Maven
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/koushika205/Eco-Intelligent-Drone-Delivery-System.git
```

### 2. Configure MySQL

Create the database:

```sql
CREATE DATABASE drone_delivery;
```

Configure your database connection using environment variables or your local application configuration. Never commit database passwords.

### 3. Run the Backend

```bash
cd EcoDroneBackend
```

On Windows:

```bash
mvnw.cmd spring-boot:run
```

The backend runs on:

`http://localhost:8080`

### 4. Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on the local Vite development URL, usually:

`http://localhost:5173`

## 🎯 Project Objectives

- Improve drone delivery efficiency.
- Optimize delivery routes using intelligent algorithms.
- Reduce unnecessary energy consumption.
- Monitor drone battery conditions.
- Automate drone allocation based on delivery requirements.
- Provide a centralized delivery management platform.

## 🔮 Future Enhancements

- Live GPS-based drone tracking.
- Weather-aware route optimization.
- Advanced machine learning-based battery prediction.
- Drone maintenance prediction.
- Integration with real drone hardware.

## 👩‍💻 Developer

**Koushika P**

B.Tech – Information Technology

Panimalar Engineering College

GitHub: https://github.com/koushika205

---

⭐ If you find this project interesting, feel free to explore the repository!