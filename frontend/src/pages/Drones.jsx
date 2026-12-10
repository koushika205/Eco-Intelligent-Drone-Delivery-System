
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function Drones() {
  const navigate = useNavigate();

  const [drones, setDrones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDrones = () => {
    setLoading(true);
    setError("");

    fetch("http://localhost:8080/api/drones")
      .then(response => {
        if (!response.ok) {
          throw new Error("Failed to fetch drones");
        }
        return response.json();
      })
      .then(data => {
        setDrones(data);
      })
      .catch(err => {
        console.error("Drone fetch error:", err);
        setError("Unable to load drones. Check backend connection.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchDrones();
  }, []);

  const getStatusClass = status => {
    switch (status) {
      case "AVAILABLE":
        return "drone-status available";
      case "BUSY":
        return "drone-status busy";
      case "MAINTENANCE":
        return "drone-status maintenance";
      default:
        return "drone-status";
    }
  };

  const getBatteryHealth = battery => {
    if (battery == null || !Number.isFinite(Number(battery))) {
      return "UNKNOWN";
    }

    const level = Number(battery);

    if (level <= 15) return "CRITICAL";
    if (level <= 30) return "LOW";
    return "GOOD";
  };

  const getBatteryClass = battery => {
    const health = getBatteryHealth(battery);

    if (health === "CRITICAL") return "battery-fill critical";
    if (health === "LOW") return "battery-fill low";
    if (health === "UNKNOWN") return "battery-fill unknown";

    return "battery-fill good";
  };

  const availableDrones = drones.filter(
    drone => drone.status === "AVAILABLE"
  ).length;

  const busyDrones = drones.filter(
    drone => drone.status === "BUSY"
  ).length;

  const maintenanceDrones = drones.filter(
    drone => drone.status === "MAINTENANCE"
  ).length;

  const lowBatteryDrones = drones.filter(
    drone => {
      const battery = Number(drone.batteryLevel);
      return drone.batteryLevel != null &&
        Number.isFinite(battery) &&
        battery > 15 && battery <= 30;
    }
  );

  const criticalBatteryDrones = drones.filter(
    drone => {
      const battery = Number(drone.batteryLevel);
      return drone.batteryLevel != null &&
        Number.isFinite(battery) &&
        battery <= 15;
    }
  );

  const fleetStats = [
    {
      title: "Total Fleet",
      value: drones.length,
      icon: "🚁",
      note: "Registered drones",
    },
    {
      title: "Available",
      value: availableDrones,
      icon: "🟢",
      note: "Ready for delivery",
    },
    {
      title: "Busy",
      value: busyDrones,
      icon: "🔵",
      note: "Currently assigned",
    },
    {
      title: "Maintenance",
      value: maintenanceDrones,
      icon: "🔧",
      note: "Under maintenance",
    },
  ];

  return (
    <div className="drones-page">

      {/* Navigation */}
      <nav className="dashboard-nav">
        <div className="dashboard-logo">
          🚁 EcoDrone
          <span className="dashboard-brand-tag">
            FLEET MANAGEMENT
          </span>
        </div>

        <div className="drone-nav-actions">
          <button
            className="drone-refresh-btn"
            onClick={fetchDrones}
            disabled={loading}
          >
            ↻ Refresh
          </button>

          <button
            className="logout-btn"
            onClick={() => navigate("/dashboard")}
          >
            ← Dashboard
          </button>
        </div>
      </nav>

      <main className="drones-content">

        {/* Header */}
        <section className="drones-hero">
          <div>
            <p className="drones-eyebrow">
              ECODRONE FLEET INTELLIGENCE
            </p>

            <h1>Drone Fleet <span>🚁</span></h1>

            <p>
              Monitor drone availability, battery health,
              capacity and fleet performance in one place.
            </p>
          </div>

          <div className="drones-hero-icon">🌿</div>
        </section>

        {/* Fleet Statistics */}
        <section className="drone-overview">
          <div className="drone-section-heading">
            <div>
              <h2>Fleet Overview</h2>
              <p>Live drone fleet information</p>
            </div>

            <span className="fleet-live">
              ● LIVE DATA
            </span>
          </div>

          <div className="drone-stats-grid">
            {fleetStats.map(stat => (
              <div className="drone-stat-card" key={stat.title}>
                <div className="drone-stat-top">
                  <span className="drone-stat-icon">
                    {stat.icon}
                  </span>
                  <span className="drone-stat-note">
                    {stat.note}
                  </span>
                </div>

                <h3>{stat.title}</h3>

                <strong>
                  {loading ? "..." : stat.value}
                </strong>
              </div>
            ))}
          </div>
        </section>

        {/* Battery Alerts */}
        {!loading && !error && (
          lowBatteryDrones.length > 0 ||
          criticalBatteryDrones.length > 0
        ) && (
          <section className="drone-alert-section">
            <h3>⚠️ Battery Health Alerts</h3>

            {criticalBatteryDrones.length > 0 && (
              <p className="critical-alert">
                🔴 {criticalBatteryDrones.length} drone(s) have
                critically low battery (15% or below).
                Charging is required.
              </p>
            )}

            {lowBatteryDrones.length > 0 && (
              <p className="low-alert">
                🟠 {lowBatteryDrones.length} drone(s) have low battery
                (16%–30%). Recharge before future assignments.
              </p>
            )}
          </section>
        )}

        {/* Loading and Error */}
        {loading && (
          <div className="drones-message drone-loading">
            <div className="delivery-loader"></div>
            <p>Loading your drone fleet...</p>
          </div>
        )}

        {error && (
          <div className="dashboard-error">
            ⚠️ {error}
            <button onClick={fetchDrones}>Try Again</button>
          </div>
        )}

        {/* Drone Cards */}
        {!loading && !error && drones.length > 0 && (
          <section className="drone-fleet-section">

            <div className="drone-section-heading">
              <div>
                <h2>Registered Drones</h2>
                <p>Individual drone performance and specifications</p>
              </div>

              <span className="drone-total-label">
                {drones.length} DRONES
              </span>
            </div>

            <div className="drone-grid">
              {drones.map(drone => {
                const battery =
                  drone.batteryLevel == null
                    ? null
                    : Number(drone.batteryLevel);

                const health = getBatteryHealth(battery);

                const safeBattery =
                  battery != null && Number.isFinite(battery)
                    ? Math.min(Math.max(battery, 0), 100)
                    : 0;

                return (
                  <article
                    className="drone-card-item premium-drone-card"
                    key={drone.id}
                  >

                    <div className="drone-card-top">
                      <div className="drone-large-icon">
                        🚁
                      </div>

                      <span className={getStatusClass(drone.status)}>
                        {drone.status || "UNKNOWN"}
                      </span>
                    </div>

                    <div className="drone-card-title">
                      <h2>{drone.droneName}</h2>
                      <p className="drone-model">
                        {drone.model}
                      </p>
                    </div>

                    {/* Battery */}
                    <div className="drone-battery-section">

                      <div className="drone-info-row">
                        <span>🔋 Battery Level</span>

                        <strong>
                          {battery != null && Number.isFinite(battery)
                            ? `${battery}%`
                            : "N/A"}
                        </strong>
                      </div>

                      <div
                        className="battery-bar premium-battery-bar"
                        role="progressbar"
                        aria-valuenow={safeBattery}
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-label="Drone battery level"
                      >
                        <div
                          className={getBatteryClass(battery)}
                          style={{ width: `${safeBattery}%` }}
                        ></div>
                      </div>

                      <div className={`battery-health ${health.toLowerCase()}`}>
                        <span>●</span> {health} BATTERY
                      </div>

                      {health === "CRITICAL" && (
                        <p className="battery-warning">
                          🔴 Critical! Charging required.
                        </p>
                      )}

                      {health === "LOW" && (
                        <p className="battery-warning">
                          🟠 Recharge before the next delivery.
                        </p>
                      )}

                      {health === "GOOD" && (
                        <p className="battery-good">
                          ✓ Battery level is healthy.
                        </p>
                      )}

                      {health === "UNKNOWN" && (
                        <p className="battery-unknown">
                          Battery information unavailable.
                        </p>
                      )}
                    </div>

                    {/* Specifications */}
                    <div className="drone-details premium-drone-details">

                      <div>
                        <span>Max Range</span>
                        <strong>
                          {drone.maxRange ?? "N/A"} km
                        </strong>
                      </div>

                      <div>
                        <span>Max Payload</span>
                        <strong>
                          {drone.maxWeight ?? "N/A"} kg
                        </strong>
                      </div>

                    </div>

                    <div className="drone-card-footer">
                      <span>DRONE ID</span>
                      <strong>#{drone.id}</strong>
                    </div>

                  </article>
                );
              })}
            </div>
          </section>
        )}

        {!loading && !error && drones.length === 0 && (
          <div className="drones-message drone-empty">
            <div>🚁</div>
            <h2>No Drones Found</h2>
            <p>No drones are currently registered in the system.</p>
          </div>
        )}

      </main>
    </div>
  );
}

export default Drones;
