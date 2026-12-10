
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function MyDeliveries() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigningId, setAssigningId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const navigate = useNavigate();

  const fetchDeliveries = useCallback(async () => {
    try {
      const response = await fetch(
        "http://localhost:8080/api/deliveries"
      );

      if (!response.ok) {
        throw new Error("Unable to fetch deliveries");
      }

      const data = await response.json();
      setDeliveries(data);
    } catch (error) {
      console.error("Fetch error:", error);
      setMessage("Unable to load deliveries. Check backend connection.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeliveries();
  }, [fetchDeliveries]);

  const handleDeliveryAction = async (deliveryId, action) => {
    if (assigningId !== null) return;

    setAssigningId(deliveryId);
    setMessage("Processing delivery...");
    setMessageType("info");

    try {
      const response = await fetch(
        `http://localhost:8080/api/deliveries/${deliveryId}/${action}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const responseText = await response.text();

      let result;

      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        result = responseText;
      }

      if (!response.ok) {
        throw new Error(
          typeof result === "string"
            ? result
            : result.message || "Delivery action failed"
        );
      }

      const messages = {
        "assign-drone": `Drone assigned successfully to delivery #${deliveryId}!`,
        start: `Delivery #${deliveryId} is now IN TRANSIT!`,
        complete: `Delivery #${deliveryId} completed successfully! Drone released.`,
      };

      setMessage(messages[action]);
      setMessageType("success");

      await fetchDeliveries();
    } catch (error) {
      console.error("Delivery action error:", error);
      setMessage(error.message || "Unable to process delivery.");
      setMessageType("error");

      await fetchDeliveries();
    } finally {
      setAssigningId(null);
    }
  };

  const handleTrackDelivery = (delivery) => {
    navigate("/route-optimization", {
      state: { delivery },
    });
  };

  const totalDeliveries = deliveries.length;

  const pendingCount = deliveries.filter(
    d => d.status === "PENDING"
  ).length;

  const assignedCount = deliveries.filter(
    d => d.status === "ASSIGNED"
  ).length;

  const transitCount = deliveries.filter(
    d => d.status === "IN_TRANSIT"
  ).length;

  const deliveredCount = deliveries.filter(
    d => d.status === "DELIVERED"
  ).length;

  const summaryCards = [
    { title: "Total Deliveries", value: totalDeliveries, icon: "📦" },
    { title: "Pending", value: pendingCount, icon: "⏳" },
    { title: "Assigned", value: assignedCount, icon: "🚁" },
    { title: "In Transit", value: transitCount, icon: "🛫" },
    { title: "Delivered", value: deliveredCount, icon: "✅" },
  ];

  return (
    <div className="deliveries-container">

      {/* Page Header */}
      <div className="deliveries-header">
        <div>
          <p className="deliveries-eyebrow">
            ECODRONE MANAGEMENT
          </p>

          <h1>My Deliveries 📦</h1>

          <p className="deliveries-subtitle">
            Manage, assign, track and complete your drone deliveries.
          </p>
        </div>

        <button
          className="refresh-btn"
          onClick={() => {
            setLoading(true);
            fetchDeliveries();
          }}
          disabled={assigningId !== null}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Notification */}
      {message && (
        <div className={`assignment-message ${messageType}`}>
          {message}
        </div>
      )}

      {/* Summary Cards */}
      <div className="delivery-summary-grid">
        {summaryCards.map(card => (
          <div className="delivery-summary-card" key={card.title}>
            <div className="delivery-summary-icon">
              {card.icon}
            </div>

            <p>{card.title}</p>

            <strong>
              {loading ? "..." : card.value}
            </strong>
          </div>
        ))}
      </div>

      {/* Delivery Table */}
      <section className="delivery-table-section">

        <div className="delivery-table-heading">
          <div>
            <h2>Delivery Records</h2>
            <p>Complete details and real-time delivery actions</p>
          </div>

          <span className="delivery-record-count">
            {loading ? "Loading..." : `${totalDeliveries} Records`}
          </span>
        </div>

        {loading ? (
          <div className="delivery-loading">
            <div className="delivery-loader"></div>
            <p>Loading delivery records...</p>
          </div>
        ) : deliveries.length === 0 ? (
          <div className="delivery-empty">
            <div>📦</div>
            <h3>No Deliveries Found</h3>
            <p>Create your first delivery to get started.</p>

            <button
              className="dashboard-btn"
              onClick={() => navigate("/create-delivery")}
            >
              + Create Delivery
            </button>
          </div>
        ) : (
          <div className="table-container">
            <table className="deliveries-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Pickup</th>
                  <th>Destination</th>
                  <th>Package</th>
                  <th>Weight</th>
                  <th>Distance</th>
                  <th>Energy Used</th>
                  <th>Remaining Battery</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned Drone</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {deliveries.map(delivery => {
                  const currentBattery = delivery.drone?.batteryLevel;
                  const consumption = delivery.estimatedEnergy;

                  // Completed deliveries already have their battery
                  // consumption deducted by the backend.
                  const remainingBattery =
                    currentBattery != null
                      ? delivery.status === "DELIVERED"
                        ? Number(currentBattery)
                        : consumption != null
                          ? Math.max(
                              0,
                              Number(currentBattery) - Number(consumption)
                            )
                          : Number(currentBattery)
                      : null;

                  return (
                    <tr key={delivery.id}>

                      <td className="delivery-id">
                        #{delivery.id}
                      </td>

                      <td>{delivery.pickupLocation || "-"}</td>

                      <td>{delivery.deliveryLocation || "-"}</td>

                      <td>{delivery.packageType || "-"}</td>

                      <td>
                        {delivery.packageWeight ?? "-"} kg
                      </td>

                      <td>
                        {delivery.distance != null
                          ? `${delivery.distance} km`
                          : "-"}
                      </td>

                      <td className="energy-value">
                        {consumption != null
                          ? `${consumption}%`
                          : "-"}
                      </td>

                      <td className="battery-value">
                        {remainingBattery != null
                          ? `${remainingBattery.toFixed(2)}%`
                          : "-"}
                      </td>

                      <td>{delivery.priority || "-"}</td>

                      <td>
                        <span
                          className={`status-badge ${
                            delivery.status?.toLowerCase()
                          }`}
                        >
                          {delivery.status}
                        </span>
                      </td>

                      <td>
                        {delivery.drone
                          ? delivery.drone.droneName
                          : "Not Assigned"}
                      </td>

                      <td className="delivery-actions">

                        {delivery.status === "PENDING" && (
                          <button
                            className="assign-drone-btn"
                            onClick={() =>
                              handleDeliveryAction(
                                delivery.id,
                                "assign-drone"
                              )
                            }
                            disabled={assigningId !== null}
                          >
                            {assigningId === delivery.id
                              ? "Processing..."
                              : "🚁 Assign Drone"}
                          </button>
                        )}

                        {delivery.status === "ASSIGNED" && (
                          <>
                            <button
                              className="start-delivery-btn"
                              onClick={() =>
                                handleDeliveryAction(
                                  delivery.id,
                                  "start"
                                )
                              }
                              disabled={assigningId !== null}
                            >
                              {assigningId === delivery.id
                                ? "Processing..."
                                : "▶ Start Delivery"}
                            </button>

                            <button
                              className="track-delivery-btn"
                              onClick={() =>
                                handleTrackDelivery(delivery)
                              }
                            >
                              📍 Track
                            </button>
                          </>
                        )}

                        {delivery.status === "IN_TRANSIT" && (
                          <>
                            <button
                              className="complete-delivery-btn"
                              onClick={() =>
                                handleDeliveryAction(
                                  delivery.id,
                                  "complete"
                                )
                              }
                              disabled={assigningId !== null}
                            >
                              {assigningId === delivery.id
                                ? "Processing..."
                                : "✓ Complete"}
                            </button>

                            <button
                              className="track-delivery-btn"
                              onClick={() =>
                                handleTrackDelivery(delivery)
                              }
                            >
                              📍 Track
                            </button>
                          </>
                        )}

                        {delivery.status === "DELIVERED" && (
                          <span className="completed-label">
                            ✓ Completed
                          </span>
                        )}

                      </td>
                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default MyDeliveries;
