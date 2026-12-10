
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function CreateDelivery() {
  const navigate = useNavigate();

  const locations = {
  "Anna Nagar": { latitude: 13.0850, longitude: 80.2101 },
  "Retteri": { latitude: 13.1247, longitude: 80.2267 },
  "MKB Nagar": { latitude: 13.1235, longitude: 80.2510 },
  "Perambur": { latitude: 13.1165, longitude: 80.2330 },
  "Kolathur": { latitude: 13.1240, longitude: 80.2180 },
  "Madhavaram": { latitude: 13.1480, longitude: 80.2310 },
  "Ambattur": { latitude: 13.1143, longitude: 80.1548 },
  "Avadi": { latitude: 13.1067, longitude: 80.0969 },
  "T. Nagar": { latitude: 13.0418, longitude: 80.2341 },
  "Guindy": { latitude: 13.0067, longitude: 80.2206 },
  "Velachery": { latitude: 12.9750, longitude: 80.2212 },
  "Adyar": { latitude: 13.0012, longitude: 80.2565 },
  "Porur": { latitude: 13.0358, longitude: 80.1562 },
  "Vadapalani": { latitude: 13.0500, longitude: 80.2121 },
  "Tambaram": { latitude: 12.9249, longitude: 80.1000 },
  "Chromepet": { latitude: 12.9516, longitude: 80.1462 },
  "Thiruvottiyur": { latitude: 13.1600, longitude: 80.3000 },
  "Royapuram": { latitude: 13.1087, longitude: 80.2950 },
};
  const [formData, setFormData] = useState({
    pickupLocation: "",
    deliveryLocation: "",
    packageType: "Standard",
    packageWeight: "",
    priority: "Normal",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    setMessage("");

    const pickupCoordinates = locations[formData.pickupLocation];
    const deliveryCoordinates = locations[formData.deliveryLocation];

    if (!pickupCoordinates || !deliveryCoordinates) {
      setMessage("Please select valid pickup and delivery locations.");
      setMessageType("error");
      return;
    }

    if (formData.pickupLocation === formData.deliveryLocation) {
      setMessage("Pickup and delivery locations must be different.");
      setMessageType("error");
      return;
    }

    const weight = Number(formData.packageWeight);

    if (!Number.isFinite(weight) || weight <= 0) {
      setMessage("Please enter a valid package weight greater than 0 kg.");
      setMessageType("error");
      return;
    }

    const deliveryData = {
      pickupLocation: formData.pickupLocation,
      deliveryLocation: formData.deliveryLocation,

      pickupLatitude: pickupCoordinates.latitude,
      pickupLongitude: pickupCoordinates.longitude,

      deliveryLatitude: deliveryCoordinates.latitude,
      deliveryLongitude: deliveryCoordinates.longitude,

      packageType: formData.packageType,
      packageWeight: weight,
      priority: formData.priority,
    };

    console.log("Sending delivery data:", deliveryData);

    setSubmitting(true);

    try {
      const response = await fetch(
        "http://localhost:8080/api/deliveries",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(deliveryData),
        }
      );

      const responseText = await response.text();

      let result = {};

      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        result = { message: responseText };
      }

      if (!response.ok) {
        throw new Error(
          result.message || result.error || "Failed to create delivery."
        );
      }

      console.log("Saved Delivery:", result);

      setMessage(
        `Delivery #${result.id ?? ""} created successfully! Your request is ready.`
      );
      setMessageType("success");

      setFormData({
        pickupLocation: "",
        deliveryLocation: "",
        packageType: "Standard",
        packageWeight: "",
        priority: "Normal",
      });
    } catch (error) {
      console.error("Error creating delivery:", error);
      setMessage(error.message || "Unable to create delivery. Please try again.");
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dashboard-page create-delivery-page">

      <nav className="dashboard-nav">
        <div className="dashboard-logo">
          🚁 EcoDrone
          <span className="dashboard-brand-tag">
            DELIVERY MANAGEMENT
          </span>
        </div>

        <button
          onClick={() => navigate("/dashboard")}
          className="logout-btn"
        >
          ← Dashboard
        </button>
      </nav>

      <main className="delivery-content">

        <section className="create-delivery-hero">
          <div>
            <p className="create-delivery-eyebrow">
              ECODRONE DELIVERY SERVICES
            </p>

            <h1>Create New Delivery <span>📦</span></h1>

            <p>
              Enter your shipment details and let EcoDrone
              manage the delivery process intelligently.
            </p>
          </div>

          <div className="create-delivery-hero-icon">
            🚁
          </div>
        </section>

        <div className="delivery-form-layout">

          <section className="delivery-card premium-delivery-card">

            <div className="delivery-form-heading">
              <div>
                <h2>Delivery Information</h2>
                <p>Complete the details below to create a delivery request.</p>
              </div>

              <span className="form-step-label">NEW REQUEST</span>
            </div>

            <form onSubmit={handleSubmit}>

              {/* Route Information */}
              <div className="form-section-heading">
                <span>01</span>
                <div>
                  <h3>Route Information</h3>
                  <p>Choose your pickup and destination locations.</p>
                </div>
              </div>

              <div className="delivery-location-grid">

                <div className="form-group">
                  <label htmlFor="pickupLocation">
                    <span>📍</span> Pickup Location
                  </label>

                  <select
                    id="pickupLocation"
                    name="pickupLocation"
                    value={formData.pickupLocation}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select pickup location</option>

                    {Object.keys(locations).map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="deliveryLocation">
                    <span>🎯</span> Delivery Destination
                  </label>

                  <select
                    id="deliveryLocation"
                    name="deliveryLocation"
                    value={formData.deliveryLocation}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select destination</option>

                    {Object.keys(locations).map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              <div className="location-info-note">
                <span>ⓘ</span>
                Select a supported location. Drone range and battery
                eligibility are checked during drone assignment.
              </div>

              <div className="form-divider"></div>

              {/* Package Information */}
              <div className="form-section-heading">
                <span>02</span>
                <div>
                  <h3>Package Information</h3>
                  <p>Provide the shipment type and weight.</p>
                </div>
              </div>

              <div className="delivery-location-grid">

                <div className="form-group">
                  <label htmlFor="packageType">
                    <span>📦</span> Package Type
                  </label>

                  <select
                    id="packageType"
                    name="packageType"
                    value={formData.packageType}
                    onChange={handleChange}
                  >
                    <option value="Standard">Standard</option>
                    <option value="Fragile">Fragile</option>
                    <option value="Food">Food</option>
                    <option value="Medical">Medical</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="packageWeight">
                    <span>⚖️</span> Package Weight (kg)
                  </label>

                  <input
                    id="packageWeight"
                    type="number"
                    name="packageWeight"
                    placeholder="Enter weight (e.g. 2.5)"
                    min="0.1"
                    step="0.1"
                    max="100"
                    value={formData.packageWeight}
                    onChange={handleChange}
                    required
                  />

                  <small>Enter the package weight in kilograms.</small>
                </div>

              </div>

              <div className="form-divider"></div>

              {/* Priority */}
              <div className="form-section-heading">
                <span>03</span>
                <div>
                  <h3>Delivery Priority</h3>
                  <p>Select how urgently the package should be delivered.</p>
                </div>
              </div>

              <div className="priority-selection">

                {[
                  {
                    value: "Normal",
                    icon: "🟢",
                    title: "Normal",
                    description: "Regular delivery",
                  },
                  {
                    value: "High",
                    icon: "🟠",
                    title: "High",
                    description: "High priority",
                  },
                  {
                    value: "Urgent",
                    icon: "🔴",
                    title: "Urgent",
                    description: "Urgent request",
                  },
                ].map((priority) => (
                  <button
                    type="button"
                    key={priority.value}
                    className={`priority-option ${
                      formData.priority === priority.value ? "selected" : ""
                    }`}
                    onClick={() => {
                      setFormData((previous) => ({
                        ...previous,
                        priority: priority.value,
                      }));
                      setMessage("");
                    }}
                    aria-pressed={formData.priority === priority.value}
                  >
                    <span className="priority-icon">
                      {priority.icon}
                    </span>

                    <strong>{priority.title}</strong>
                    <small>{priority.description}</small>
                  </button>
                ))}

              </div>

              {/* Message */}
              {message && (
                <div className={`delivery-form-message ${messageType}`}>
                  {message}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                className="delivery-submit premium-submit"
                disabled={submitting}
              >
                {submitting
                  ? "Creating Delivery..."
                  : "🚁 Create Delivery Request →"}
              </button>

              <p className="delivery-form-footer">
                Your delivery request will be saved in the EcoDrone system.
              </p>

              {messageType === "success" && (
                <button
                  type="button"
                  className="view-deliveries-link"
                  onClick={() => navigate("/my-deliveries")}
                >
                  View My Deliveries →
                </button>
              )}

            </form>
          </section>

          <aside className="delivery-side-panel">

            <div className="delivery-side-card">
              <div className="side-card-icon">🌿</div>
              <h3>Smart Delivery Management</h3>
              <p>
                EcoDrone checks drone availability, package capacity,
                delivery distance and battery requirements during assignment.
              </p>
            </div>

            <div className="delivery-side-card">
              <div className="side-card-icon">🛡️</div>
              <h3>Battery Safety</h3>
              <p>
                The assignment system checks the required energy and
                minimum battery reserve before selecting a drone.
              </p>
            </div>

            <div className="delivery-side-card">
              <div className="side-card-icon">🗺️</div>
              <h3>Route Optimization</h3>
              <p>
                Use the route optimization module to visualize the
                simulated delivery path.
              </p>
            </div>

          </aside>

        </div>
      </main>
    </div>
  );
}

export default CreateDelivery;
