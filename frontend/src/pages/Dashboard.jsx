
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function Dashboard() {
  const navigate = useNavigate();

  const [drones, setDrones] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleLogout = () => {
    navigate("/login");
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [dronesResponse, deliveriesResponse] = await Promise.all([
          fetch("http://localhost:8080/api/drones"),
          fetch("http://localhost:8080/api/deliveries"),
        ]);

        if (!dronesResponse.ok || !deliveriesResponse.ok) {
          throw new Error("Failed to fetch dashboard data");
        }

        const dronesData = await dronesResponse.json();
        const deliveriesData = await deliveriesResponse.json();

        setDrones(dronesData);
        setDeliveries(deliveriesData);
      } catch (err) {
        console.error(err);
        setError("Unable to connect to the backend.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const totalDrones = drones.length;

  const availableDrones = drones.filter(
    drone => drone.status === "AVAILABLE"
  ).length;

  const busyDrones = drones.filter(
    drone => drone.status === "BUSY"
  ).length;

  const lowBatteryDrones = drones.filter(
    drone =>
      drone.batteryLevel != null &&
      Number(drone.batteryLevel) > 15 &&
      Number(drone.batteryLevel) <= 30
  ).length;

  const criticalBatteryDrones = drones.filter(
    drone =>
      drone.batteryLevel != null &&
      Number(drone.batteryLevel) <= 15
  ).length;

  const totalDeliveries = deliveries.length;

  const pendingDeliveries = deliveries.filter(
    delivery => delivery.status === "PENDING"
  ).length;

  const assignedDeliveries = deliveries.filter(
    delivery => delivery.status === "ASSIGNED"
  ).length;

  const deliveredCount = deliveries.filter(
    delivery => delivery.status === "DELIVERED"
  ).length;

  const stats = [
    { title: "Total Drones", value: totalDrones, icon: "🚁", note: "Fleet size" },
    { title: "Available Drones", value: availableDrones, icon: "🟢", note: "Ready for delivery" },
    { title: "Busy Drones", value: busyDrones, icon: "🔵", note: "Currently assigned" },
    { title: "Total Deliveries", value: totalDeliveries, icon: "📦", note: "All requests" },
    { title: "Pending", value: pendingDeliveries, icon: "⏳", note: "Awaiting assignment" },
    { title: "Assigned", value: assignedDeliveries, icon: "🚀", note: "Ready or in progress" },
    { title: "Low Battery", value: lowBatteryDrones, icon: "🟠", note: "16% – 30%" },
    { title: "Critical Battery", value: criticalBatteryDrones, icon: "🔴", note: "15% or below" },
  ];

  const quickActions = [
    {
      icon: "📦",
      title: "Create Delivery",
      description: "Register a new package and schedule a drone delivery.",
      button: "Create Delivery",
      path: "/create-delivery",
    },
    {
      icon: "📋",
      title: "My Deliveries",
      description: "Manage delivery requests and monitor their progress.",
      button: "View Deliveries",
      path: "/my-deliveries",
    },
    {
      icon: "🚁",
      title: "Drone Fleet",
      description: "Check drone availability, battery and fleet health.",
      button: "View Fleet",
      path: "/drones",
    },
    {
      icon: "🗺️",
      title: "Route Optimization",
      description: "Explore optimized routes and drone movement simulation.",
      button: "Optimize Route",
      path: "/route-optimization",
    },
  ];

  return (
    <div className="dashboard-page">

      <nav className="dashboard-nav">
        <div className="dashboard-logo">
          🚁 EcoDrone
          <span className="dashboard-brand-tag">DELIVERY SYSTEM</span>
        </div>

        <div className="dashboard-nav-right">
          <span className="system-online">
            <span className="online-dot"></span>
            System Online
          </span>

          <button onClick={handleLogout} className="logout-btn">
            Logout ↗
          </button>
        </div>
      </nav>

      <main className="dashboard-content">

        <section className="dashboard-hero">
          <div>
            <p className="dashboard-eyebrow">FLEET MANAGEMENT OVERVIEW</p>
            <h1>Welcome to EcoDrone <span>🚁</span></h1>
            <p>
              Manage your drone fleet, optimize delivery routes
              and monitor energy consumption from one platform.
            </p>
          </div>

          <div className="dashboard-hero-icon">🌿</div>
        </section>

        {error && (
          <div className="dashboard-error">
            ⚠️ {error}
          </div>
        )}

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <h2>Fleet & Delivery Overview</h2>
              <p>Live information from your EcoDrone backend</p>
            </div>
            <span className="live-indicator">● LIVE DATA</span>
          </div>

          <div className="dashboard-stats">
            {stats.map((stat, index) => (
              <div className="stat-card" key={stat.title}>
                <div className="stat-top">
                  <div className="stat-icon">{stat.icon}</div>
                  <span className="stat-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3>{stat.title}</h3>

                <strong>
                  {loading ? "..." : stat.value}
                </strong>

                <p className="battery-stat-note">{stat.note}</p>
              </div>
            ))}
          </div>
        </section>

        {!loading && (lowBatteryDrones > 0 || criticalBatteryDrones > 0) && (
          <section className="battery-alert-panel">
            <h3>⚠️ Fleet Battery Alert</h3>

            {criticalBatteryDrones > 0 && (
              <p className="critical-alert">
                {criticalBatteryDrones} drone(s) have critically low battery.
                Charging is required.
              </p>
            )}

            {lowBatteryDrones > 0 && (
              <p className="low-alert">
                {lowBatteryDrones} drone(s) have low battery.
                Check charging requirements.
              </p>
            )}
          </section>
        )}

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Access your main project features</p>
            </div>
          </div>

          <div className="dashboard-grid">
            {quickActions.map(action => (
              <div className="dashboard-card" key={action.title}>
                <div className="card-icon">{action.icon}</div>
                <h2>{action.title}</h2>
                <p>{action.description}</p>

                <button
                  className="dashboard-btn"
                  onClick={() => navigate(action.path)}
                >
                  {action.button} →
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="dashboard-summary">
          <div>
            <span>DELIVERIES COMPLETED</span>
            <strong>{loading ? "..." : deliveredCount}</strong>
          </div>
          <div>
            <span>FLEET AVAILABILITY</span>
            <strong>
              {loading || totalDrones === 0
                ? loading ? "..." : "0%"
                : `${Math.round((availableDrones / totalDrones) * 100)}%`}
            </strong>
          </div>
          <div>
            <span>ACTIVE DRONES</span>
            <strong>{loading ? "..." : busyDrones}</strong>
          </div>
        </section>

      </main>
    </div>
  );
}

export default Dashboard;
