
import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import "./RouteOptimization.css";

function mapCoordinatesToGrid(pickup, destination) {
  const mapAxis = (first, second) => {
    if (first === second) return [2, 2];

    const min = Math.min(first, second);
    const max = Math.max(first, second);

    return [
      Math.round(((first - min) / (max - min)) * 4),
      Math.round(((second - min) / (max - min)) * 4)
    ];
  };

  const [startX, endX] = mapAxis(
    pickup.longitude,
    destination.longitude
  );

  const [startY, endY] = mapAxis(
    pickup.latitude,
    destination.latitude
  );

  return { startX, startY, endX, endY };
}

function RouteOptimization() {
  const location = useLocation();
  const selectedDelivery = location.state?.delivery;

  const [delivery, setDelivery] = useState(selectedDelivery || null);
  const [drones, setDrones] = useState([]);

  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  const [endX, setEndX] = useState(4);
  const [endY, setEndY] = useState(4);
  const [obstacles, setObstacles] = useState("1,0\n1,1\n1,2");

  const [path, setPath] = useState([]);
  const [steps, setSteps] = useState(null);
  const [message, setMessage] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTracking, setIsTracking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [clock, setClock] = useState(new Date());

  // Load drone fleet
  useEffect(() => {
    const fetchDrones = async () => {
      try {
        const response = await fetch("http://localhost:8080/api/drones");
        if (!response.ok) throw new Error("Unable to load drone fleet");
        setDrones(await response.json());
      } catch (error) {
        console.error("Drone fetch error:", error);
      }
    };

    fetchDrones();
    const refresh = setInterval(fetchDrones, 10000);
    return () => clearInterval(refresh);
  }, []);

  // Update dashboard clock
  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch selected delivery
  useEffect(() => {
    if (!selectedDelivery?.id) return;

    const fetchDelivery = async () => {
      try {
        const response = await fetch(
          `http://localhost:8080/api/deliveries/${selectedDelivery.id}`
        );

        if (!response.ok) {
          throw new Error("Unable to fetch delivery details");
        }

        setDelivery(await response.json());
      } catch (error) {
        console.error("Delivery fetch error:", error);
      }
    };

    fetchDelivery();
  }, [selectedDelivery?.id]);

  // Convert delivery coordinates into the 5x5 simulation grid
  useEffect(() => {
    if (!delivery) return;

    const coordinates = [
      Number(delivery.pickupLatitude),
      Number(delivery.pickupLongitude),
      Number(delivery.deliveryLatitude),
      Number(delivery.deliveryLongitude)
    ];

    if (!coordinates.every(Number.isFinite)) return;

    const grid = mapCoordinatesToGrid(
      {
        latitude: coordinates[0],
        longitude: coordinates[1]
      },
      {
        latitude: coordinates[2],
        longitude: coordinates[3]
      }
    );

    setStartX(grid.startX);
    setStartY(grid.startY);
    setEndX(grid.endX);
    setEndY(grid.endY);
  }, [delivery]);

  // Animate drone and complete the backend delivery
  useEffect(() => {
    if (!isTracking || path.length === 0) return;

    if (currentIndex >= path.length - 1) {
      setIsTracking(false);

      const completeDelivery = async () => {
        try {
          if (delivery?.id && delivery.status === "IN_TRANSIT") {
            const response = await fetch(
              `http://localhost:8080/api/deliveries/${delivery.id}/complete`,
              { method: "POST" }
            );

            if (!response.ok) {
              throw new Error("Backend delivery completion failed");
            }

            const completedDelivery = await response.json();
            setDelivery(completedDelivery);
          }

          setMessage("Delivery completed successfully.");
          const response = await fetch("http://localhost:8080/api/drones");
          if (response.ok) setDrones(await response.json());
        } catch (error) {
          console.error("Completion error:", error);
          setMessage(
            "Simulation completed, but backend status update failed."
          );
        }
      };

      completeDelivery();
      return;
    }

    const timer = setTimeout(() => {
      setCurrentIndex(index => index + 1);
    }, 800);

    return () => clearTimeout(timer);
  }, [isTracking, currentIndex, path, delivery]);

  // Request optimized route from Spring Boot
  const optimizeRoute = async () => {
    try {
      setLoading(true);
      setIsTracking(false);
      setCurrentIndex(0);
      setPath([]);
      setSteps(null);
      setMessage("Calculating optimized flight path...");

      const obstacleList = obstacles
        .split("\n")
        .map(item => item.trim())
        .filter(Boolean);

      const response = await fetch(
        "http://localhost:8080/api/routes/optimize",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            startX: Number(startX),
            startY: Number(startY),
            endX: Number(endX),
            endY: Number(endY),
            gridWidth: 5,
            gridHeight: 5,
            obstacles: obstacleList
          })
        }
      );

      if (!response.ok) throw new Error("Route optimization failed");

      const data = await response.json();

      setPath(data.path || []);
      setSteps(data.totalSteps);

      setMessage(
        data.pathFound
          ? "Optimized route found. Ready for tracking."
          : "No valid route found. Adjust the obstacles."
      );
    } catch (error) {
      console.error("Route error:", error);
      setPath([]);
      setSteps(null);
      setMessage("Unable to connect to backend. Check whether it is running.");
    } finally {
      setLoading(false);
    }
  };

  // Start simulated drone movement
  const startTracking = () => {
    if (path.length > 1) {
      setCurrentIndex(0);
      setIsTracking(true);
      setMessage("Drone is now in transit...");
    }
  };

  const currentPosition = path[currentIndex];

  const progress =
    path.length > 1
      ? Math.round((currentIndex / (path.length - 1)) * 100)
      : 0;

  const pathSet = new Set(path.map(point => `${point[0]},${point[1]}`));

  const obstacleSet = new Set(
    obstacles
      .split("\n")
      .map(item => item.trim())
      .filter(Boolean)
  );

  const trackingStatus =
    progress === 100 && path.length > 1
      ? "DELIVERED"
      : isTracking
      ? "IN TRANSIT"
      : path.length > 1
      ? "READY"
      : "STANDBY";

  const availableDrones = drones.filter(
    drone => drone.status === "AVAILABLE"
  ).length;

  const busyDrones = drones.filter(
    drone => drone.status === "BUSY"
  ).length;

  const lowBatteryDrones = drones.filter(
    drone => Number(drone.batteryLevel) <= 30
  );

  const assignedDrone = delivery?.drone;

  const routePoints = path
    .map(point => `${point[0] * 100 + 50},${point[1] * 100 + 50}`)
    .join(" ");

  const batteryColor = battery => {
    if (Number(battery) <= 15) return "critical";
    if (Number(battery) <= 30) return "warning";
    return "healthy";
  };

  const flightLog = [
    {
      time: clock.toLocaleTimeString("en-GB"),
      name: assignedDrone?.droneName || "EcoDrone",
      event: isTracking ? "Flight path tracking in progress" : "Airspace system monitoring",
      type: "green"
    },
    {
      time: clock.toLocaleTimeString("en-GB"),
      name: "Route",
      event: path.length ? `${steps} route steps calculated` : "Awaiting route optimization",
      type: "blue"
    },
    {
      time: clock.toLocaleTimeString("en-GB"),
      name: "Mission",
      event: delivery ? `Delivery #${delivery.id} · ${delivery.status}` : "No delivery selected",
      type: "yellow"
    }
  ];

  return (
    <div className="airspace-page">
      <header className="airspace-topbar">
        <div className="airspace-brand">
          <span className="brand-symbol">E</span>
          <span>ECODRONE <small>AIRSPACE OVERVIEW</small></span>
        </div>

        <nav className="airspace-nav">
          <span>LIVE</span>
          <span>MISSION</span>
          <span className="active">AIRSPACE</span>
          <span>ENERGY</span>
        </nav>

        <div className="airspace-top-status">
          <span className="clock-display">{clock.toLocaleTimeString("en-GB")}</span>
          <span className="connected-indicator"><i /> CONNECTED</span>
          <span className="settings-symbol">⚙</span>
        </div>
      </header>

      <main className="airspace-main">
        {/* LEFT PANEL */}
        <aside className="airspace-left">
          <section className="air-panel aircraft-panel">
            <div className="panel-heading">
              <h3>ACTIVE AIRCRAFT</h3>
              <span>({drones.length})</span>
            </div>

            <div className="aircraft-list">
              {drones.map(drone => (
                <article className="aircraft-card" key={drone.id}>
                  <div className="aircraft-card-top">
                    <span className="drone-icon">✣</span>
                    <strong>{drone.droneName}</strong>
                    <span className="aircraft-altitude">
                      {drone.maxRange} km
                    </span>
                  </div>

                  <div className="aircraft-battery">
                    <span>Battery</span>
                    <div className="mini-battery">
                      <i
                        className={batteryColor(drone.batteryLevel)}
                        style={{ width: `${Math.min(100, Math.max(0, Number(drone.batteryLevel) || 0))}%` }}
                      />
                    </div>
                    <b>{drone.batteryLevel ?? 0}%</b>
                  </div>

                  <div className="aircraft-meta">
                    <span>Model: {drone.model}</span>
                    <span>Capacity: {drone.maxWeight} kg</span>
                    <span className={`air-status ${String(drone.status || "").toLowerCase()}`}>
                      {drone.status}
                    </span>
                  </div>
                </article>
              ))}

              {drones.length === 0 && (
                <p className="empty-airspace">No aircraft data available.</p>
              )}
            </div>
          </section>

          <section className="air-panel system-panel">
            <div className="panel-heading">
              <h3>SYSTEM STATUS</h3>
            </div>
            <div className="system-row"><span>⌁ Total Aircraft</span><b>{drones.length}</b></div>
            <div className="system-row"><span>● Available Drones</span><b>{availableDrones}</b></div>
            <div className="system-row"><span>◉ Active Missions</span><b>{busyDrones}</b></div>
            <div className="system-row"><span>⚠ Battery Alerts</span><b>{lowBatteryDrones.length}</b></div>
            <div className="system-normal"><i /> All Systems Operational</div>
          </section>

          <section className="air-panel route-config-panel">
            <div className="panel-heading">
              <h3>ROUTE CONFIGURATION</h3>
            </div>

            <div className="coordinate-fields">
              <label>START X
                <input type="number" min="0" max="4" value={startX}
                  onChange={e => setStartX(e.target.value)} disabled={isTracking} />
              </label>
              <label>START Y
                <input type="number" min="0" max="4" value={startY}
                  onChange={e => setStartY(e.target.value)} disabled={isTracking} />
              </label>
              <label>DEST. X
                <input type="number" min="0" max="4" value={endX}
                  onChange={e => setEndX(e.target.value)} disabled={isTracking} />
              </label>
              <label>DEST. Y
                <input type="number" min="0" max="4" value={endY}
                  onChange={e => setEndY(e.target.value)} disabled={isTracking} />
              </label>
            </div>

            <label className="obstacle-label">OBSTACLES (X,Y PER LINE)</label>
            <textarea
              value={obstacles}
              onChange={e => setObstacles(e.target.value)}
              disabled={isTracking}
              rows="3"
            />

            <button className="air-button primary" onClick={optimizeRoute} disabled={isTracking || loading}>
              {loading ? "CALCULATING..." : "⌁ OPTIMIZE ROUTE"}
            </button>
            <button className="air-button secondary" onClick={startTracking}
              disabled={path.length < 2 || isTracking}>
              ▶ START DRONE TRACKING
            </button>
          </section>
        </aside>

        {/* CENTER MAP */}
        <section className="airspace-map-panel">
          <div className="map-toolbar">
            <div className="map-tools">
              <span>▦</span><span>⌖</span><span>⬡</span><span>⌁</span>
              <span className="toolbar-divider" />
              <span>＋</span><span>−</span>
            </div>
            <div className="map-view-label">SIMULATION MAP · 5 × 5 GRID</div>
            <span className="map-3d">2D</span>
          </div>

          <div className="tactical-map">
            <div className="map-terrain terrain-one" />
            <div className="map-terrain terrain-two" />
            <div className="map-terrain terrain-three" />
            <div className="map-road road-one" />
            <div className="map-road road-two" />
            <div className="map-road road-three" />
            <div className="map-water" />

            <div className="restricted-zone">
              <span>RESTRICTED ZONE</span>
            </div>
            <div className="caution-zone">
              <span>CAUTION AREA</span>
            </div>

            <div className="map-grid-overlay">
              {Array.from({ length: 25 }, (_, index) => {
                const x = index % 5;
                const y = Math.floor(index / 5);
                const key = `${x},${y}`;
                const isStart = x === Number(startX) && y === Number(startY);
                const isEnd = x === Number(endX) && y === Number(endY);
                const isDrone = currentPosition &&
                  currentPosition[0] === x && currentPosition[1] === y;

                return (
                  <div
                    key={key}
                    className={`map-grid-cell ${obstacleSet.has(key) ? "blocked" : ""} ${pathSet.has(key) ? "on-path" : ""}`}
                  >
                    {isStart && <span className="map-pin pickup-pin">P</span>}
                    {isEnd && <span className="map-pin destination-pin">D</span>}
                    {isDrone && <span className="map-pin live-drone-pin">✣</span>}
                    {obstacleSet.has(key) && !isStart && !isEnd && <span className="obstacle-mark">×</span>}
                  </div>
                );
              })}
            </div>

            <svg className="flight-route-svg" viewBox="0 0 500 500" preserveAspectRatio="none">
              {path.length > 1 && (
                <>
                  <polyline points={routePoints} className="route-shadow-line" />
                  <polyline
                    points={path.slice(0, currentIndex + 1)
                      .map(point => `${point[0] * 100 + 50},${point[1] * 100 + 50}`)
                      .join(" ")}
                    className="route-completed-line"
                  />
                  <polyline points={routePoints} className="route-dashed-line" />
                </>
              )}
            </svg>

            <div className="map-label label-north">N ↑</div>
            <div className="map-label label-zone">ECO AIRSPACE GRID</div>
            <div className="map-scale"><span /> 500 m SIMULATION SCALE</div>

            <div className="map-legend">
              <span><i className="legend-flight" /> Flight Path</span>
              <span><i className="legend-caution" /> Caution</span>
              <span><i className="legend-restricted" /> Restricted</span>
              <span><i className="legend-obstacle" /> Obstacle</span>
            </div>
          </div>

          <div className="map-footer">
            <span>MISSION: {delivery ? `#${delivery.id}` : "UNASSIGNED"}</span>
            <span>ALGORITHM: A* PATHFINDING</span>
            <span>GRID: 5 × 5</span>
          </div>
        </section>

        {/* RIGHT PANEL */}
        <aside className="airspace-right">
          <section className="air-panel alerts-panel">
            <div className="panel-heading">
              <h3>ALERTS</h3>
              <span>({lowBatteryDrones.length + (message && message.toLowerCase().includes("failed") ? 1 : 0)})</span>
            </div>

            {lowBatteryDrones.length > 0 ? (
              lowBatteryDrones.map(drone => (
                <div className="alert-item danger" key={drone.id}>
                  <span className="alert-icon">!</span>
                  <div>
                    <strong>Low Battery Warning</strong>
                    <p>{drone.droneName} · {drone.batteryLevel}% remaining</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="alert-item success">
                <span className="alert-icon">✓</span>
                <div><strong>Fleet Battery Normal</strong><p>No critical battery alerts</p></div>
              </div>
            )}

            {message && (
              <div className="alert-item info">
                <span className="alert-icon">i</span>
                <div><strong>Mission Update</strong><p>{message}</p></div>
              </div>
            )}

            <div className="alert-acknowledged">SYSTEM MONITORING ACTIVE</div>
          </section>

          <section className="air-panel mission-panel">
            <div className="panel-heading"><h3>MISSION STATUS</h3></div>
            <div className="mission-status-item">
              <span className="mission-check">✓</span>
              <div><strong>Route Optimization</strong><p>{path.length > 1 ? "Completed" : "Awaiting calculation"}</p></div>
            </div>
            <div className="mission-status-item">
              <span className="mission-check">✓</span>
              <div><strong>Drone Assignment</strong><p>{assignedDrone ? assignedDrone.droneName : "Awaiting assignment"}</p></div>
            </div>
            <div className="mission-status-item">
              <span className="mission-check">{isTracking ? "●" : "✓"}</span>
              <div><strong>Flight Tracking</strong><p>{trackingStatus}</p></div>
            </div>
            <div className="mission-status-item">
              <span className="mission-check standby">↩</span>
              <div><strong>Return-to-Base</strong><p>Standby</p></div>
            </div>
          </section>

          <section className="air-panel delivery-panel">
            <div className="panel-heading"><h3>SELECTED MISSION</h3></div>
            {delivery ? (
              <>
                <div className="selected-mission-id">DELIVERY #{delivery.id}</div>
                <p><span>FROM</span>{delivery.pickupLocation}</p>
                <p><span>TO</span>{delivery.deliveryLocation}</p>
                <p><span>STATUS</span>{delivery.status}</p>
                <p><span>PRIORITY</span>{delivery.priority}</p>
              </>
            ) : (
              <p className="no-mission">Open Route Optimization from a delivery record to view mission details.</p>
            )}
          </section>
        </aside>
      </main>

      {/* BOTTOM INFORMATION STRIP */}
      <section className="airspace-bottom">
        <div className="air-panel flight-log-panel">
          <div className="panel-heading">
            <h3>FLIGHT LOG</h3><span className="live-tag">● LIVE</span>
          </div>
          <div className="flight-log-list">
            {flightLog.map((entry, index) => (
              <div className="flight-log-row" key={index}>
                <time>{entry.time}</time>
                <strong className={entry.type}>{entry.name}</strong>
                <span>{entry.event}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="air-panel battery-status-panel">
          <div className="panel-heading"><h3>BATTERY STATUS</h3></div>
          <div className="battery-fleet-grid">
            {drones.map(drone => (
              <div className="battery-fleet-card" key={drone.id}>
                <strong>{drone.droneName}</strong>
                <b>{drone.batteryLevel ?? 0}%</b>
                <div className="battery-track">
                  <i
                    className={batteryColor(drone.batteryLevel)}
                    style={{ width: `${Math.min(100, Math.max(0, Number(drone.batteryLevel) || 0))}%` }}
                  />
                </div>
              </div>
            ))}
            {drones.length === 0 && <p>No battery data available.</p>}
          </div>
        </div>

        <div className="air-panel handoff-panel">
          <div className="panel-heading"><h3>MISSION HANDOFFS</h3></div>
          <div className="handoff-flow">
            <div className="handoff-node">
              <span>✣</span><strong>{assignedDrone?.droneName || "DRONE"}</strong><small>Assigned aircraft</small>
            </div>
            <div className="handoff-arrow">⟶</div>
            <div className="handoff-node active-node">
              <span>⌖</span><strong>MISSION</strong><small>{trackingStatus}</small>
            </div>
            <div className="handoff-arrow">⟶</div>
            <div className="handoff-node">
              <span>⌂</span><strong>DESTINATION</strong><small>{delivery?.deliveryLocation || "Awaiting mission"}</small>
            </div>
          </div>
        </div>
      </section>

      <footer className="airspace-footer">
        <span>ECODRONE AIRSPACE CONTROL</span>
        <span>WEB-BASED DRONE DELIVERY SIMULATION · A* ROUTE OPTIMIZATION</span>
        <span>ALL SYSTEMS MONITORED</span>
      </footer>
    </div>
  );
}

export default RouteOptimization;
