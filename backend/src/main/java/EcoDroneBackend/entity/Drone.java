package EcoDroneBackend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "drones")
public class Drone {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String droneName;

    private String model;

    private Double maxWeight;

    private Double batteryLevel;

    private Double maxRange;

    private String status;

    // Phase 12: Battery health percentage
    private Double batteryHealth = 100.0;

    public Drone() {
    }

    public Long getId() {
        return id;
    }

    public String getDroneName() {
        return droneName;
    }

    public void setDroneName(String droneName) {
        this.droneName = droneName;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public Double getMaxWeight() {
        return maxWeight;
    }

    public void setMaxWeight(Double maxWeight) {
        this.maxWeight = maxWeight;
    }

    public Double getBatteryLevel() {
        return batteryLevel;
    }

    public void setBatteryLevel(Double batteryLevel) {
        this.batteryLevel = batteryLevel;
    }

    public Double getMaxRange() {
        return maxRange;
    }

    public void setMaxRange(Double maxRange) {
        this.maxRange = maxRange;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Double getBatteryHealth() {
        return batteryHealth;
    }

    public void setBatteryHealth(Double batteryHealth) {
        this.batteryHealth = batteryHealth;
    }

    // Phase 12: Battery condition
    @Transient
    public String getBatteryCondition() {

        if (batteryLevel == null) {
            return "UNKNOWN";
        }

        if (batteryLevel < 10) {
            return "CRITICAL";
        } else if (batteryLevel < 20) {
            return "VERY_LOW";
        } else if (batteryLevel < 40) {
            return "LOW";
        } else if (batteryLevel < 70) {
            return "NORMAL";
        } else {
            return "GOOD";
        }
    }

    // Phase 12: Battery warning
    @Transient
    public String getBatteryWarning() {

        if (batteryLevel == null) {
            return "Battery level unavailable";
        }

        if (batteryLevel < 10) {
            return "CRITICAL: Drone requires immediate charging!";
        } else if (batteryLevel < 20) {
            return "WARNING: Battery is very low!";
        } else if (batteryLevel < 40) {
            return "LOW BATTERY: Please charge the drone soon.";
        } else {
            return "Battery level is safe.";
        }
    }

    // Phase 12: Battery health condition
    @Transient
    public String getBatteryHealthStatus() {

        if (batteryHealth == null) {
            return "NOT_RECORDED";
        }

        if (batteryHealth >= 80) {
            return "GOOD";
        } else if (batteryHealth >= 50) {
            return "MODERATE";
        } else {
            return "POOR";
        }
    }
}