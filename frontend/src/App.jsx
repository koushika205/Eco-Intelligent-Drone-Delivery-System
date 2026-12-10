import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CreateDelivery from "./pages/CreateDelivery";
import MyDeliveries from "./pages/MyDeliveries";
import Drones from "./pages/Drones";
import RouteOptimization from "./pages/RouteOptimization";
import "./App.css";
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">
          🚁 <span>EcoDrone</span>
        </div>

        <div className="nav-links">
  <a href="#home">Home</a>
  <a href="#features">Features</a>
  <a href="#about">About</a>

  <Link to="/route-optimization">
    Route Optimization
  </Link>

  <Link to="/login" className="login-btn">Login</Link>
</div>
      </nav>

      <main id="home" className="hero">
        <div className="hero-content">
          <p className="tagline">SMART • ECO • INTELLIGENT</p>

          <h1>
            Intelligent Drone
            <br />
            Delivery System
          </h1>

          <p className="description">
            An intelligent web-based platform for efficient drone delivery
            with adaptive route optimization, predictive energy management,
            and real-time tracking.
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="primary-btn">Get Started</Link>
            <button className="secondary-btn">Explore Features</button>
          </div>
        </div>

        <div className="drone-card">
          <div className="drone-icon">🚁</div>

          <h2>Smart Delivery</h2>

          <p>
            Optimized routes. Efficient energy usage. Real-time monitoring.
          </p>

          <div className="status">
            <span className="status-dot"></span>
            System Ready
          </div>
        </div>
      </main>

      <section id="features" className="features">
        <h2>Intelligent Delivery Features</h2>

        <div className="feature-grid">
          <div className="feature-card">
            <span>🧭</span>
            <h3>Adaptive Routing</h3>
            <p>
              Find efficient delivery routes using intelligent route
              optimization.
            </p>
          </div>

          <div className="feature-card">
            <span>🔋</span>
            <h3>Energy Management</h3>
            <p>
              Predict and manage drone energy consumption for safer deliveries.
            </p>
          </div>

          <div className="feature-card">
            <span>📍</span>
            <h3>Real-Time Tracking</h3>
            <p>
              Monitor simulated drone movement and delivery status in real
              time.
            </p>
          </div>

          <div className="feature-card">
            <span>🤖</span>
            <h3>AI Prediction</h3>
            <p>
              Use machine learning to predict delivery time and energy
              requirements.
            </p>
          </div>
        </div>
      </section>

      <footer>
        <p>
          © 2026 EcoDrone — Intelligent Web-Based Drone Delivery System
        </p>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/create-delivery" element={<CreateDelivery />} />
        <Route path="/my-deliveries" element={<MyDeliveries />} />
        <Route path="/drones" element={<Drones />} />
        <Route path="/route-optimization" element={<RouteOptimization />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;