
package EcoDroneBackend.service;

import EcoDroneBackend.entity.Delivery;
import EcoDroneBackend.entity.Drone;
import EcoDroneBackend.repository.DeliveryRepository;
import EcoDroneBackend.repository.DroneRepository;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DeliveryService {

    private final DeliveryRepository deliveryRepository;
    private final DroneRepository droneRepository;

    private static final double BATTERY_RESERVE = 20.0;
    private static final double MINIMUM_BATTERY_LEVEL = 30.0;

    public DeliveryService(
            DeliveryRepository deliveryRepository,
            DroneRepository droneRepository) {

        this.deliveryRepository = deliveryRepository;
        this.droneRepository = droneRepository;
    }

    // =========================================================
    // CALCULATE DISTANCE USING HAVERSINE FORMULA
    // =========================================================

    public double calculateDistance(
            double pickupLatitude,
            double pickupLongitude,
            double deliveryLatitude,
            double deliveryLongitude) {

        final double EARTH_RADIUS = 6371.0;

        double latDistance = Math.toRadians(
                deliveryLatitude - pickupLatitude);

        double lonDistance = Math.toRadians(
                deliveryLongitude - pickupLongitude);

        double a =
                Math.sin(latDistance / 2)
                        * Math.sin(latDistance / 2)
                +
                Math.cos(Math.toRadians(pickupLatitude))
                        * Math.cos(Math.toRadians(deliveryLatitude))
                        * Math.sin(lonDistance / 2)
                        * Math.sin(lonDistance / 2);

        double c =
                2 * Math.atan2(
                        Math.sqrt(a),
                        Math.sqrt(1 - a));

        return EARTH_RADIUS * c;
    }

    // =========================================================
    // CALCULATE ESTIMATED BATTERY CONSUMPTION
    // =========================================================

    public double calculateEnergy(
            double distance,
            double packageWeight) {

        double baseConsumption = distance * 0.5;

        double weightConsumption =
                distance * packageWeight * 0.1;

        double totalConsumption =
                baseConsumption + weightConsumption;

        return Math.round(totalConsumption * 100.0) / 100.0;
    }

    // =========================================================
    // PHASE 13 - ENERGY-EFFICIENT DRONE ASSIGNMENT
    // =========================================================

    @Transactional
    public Delivery assignDrone(Long deliveryId) {

        // Find delivery
        Delivery delivery =
                deliveryRepository.findById(deliveryId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Delivery not found"));

        // Check coordinates
        if (delivery.getPickupLatitude() == null
                || delivery.getPickupLongitude() == null
                || delivery.getDeliveryLatitude() == null
                || delivery.getDeliveryLongitude() == null) {

            throw new RuntimeException(
                    "Delivery coordinates are missing");
        }

        // Calculate distance
        double distance = calculateDistance(
                delivery.getPickupLatitude(),
                delivery.getPickupLongitude(),
                delivery.getDeliveryLatitude(),
                delivery.getDeliveryLongitude()
        );

        distance = Math.round(distance * 100.0) / 100.0;

        delivery.setDistance(distance);

        // Calculate estimated energy
        double energy = calculateEnergy(
                distance,
                delivery.getPackageWeight()
        );

        delivery.setEstimatedEnergy(energy);

        // Required battery including safety reserve
        double requiredBattery =
                energy + BATTERY_RESERVE;

        // Find available drones
        List<Drone> availableDrones =
                droneRepository.findByStatus("AVAILABLE");

        if (availableDrones.isEmpty()) {

            throw new RuntimeException(
                    "No available drones");
        }

        // =====================================================
        // SELECT MOST ENERGY-EFFICIENT SUITABLE DRONE
        // =====================================================

        Drone selectedDrone = null;

        double lowestRemainingBattery = Double.MAX_VALUE;

        for (Drone drone : availableDrones) {

            // Check package weight
            boolean weightSuitable =
                    drone.getMaxWeight() != null
                    && drone.getMaxWeight()
                    >= delivery.getPackageWeight();

            // Check delivery range
            boolean rangeSuitable =
                    drone.getMaxRange() != null
                    && drone.getMaxRange() >= distance;

            // Check battery level and reserve
            boolean batterySuitable =
                    drone.getBatteryLevel() != null
                    && drone.getBatteryLevel()
                    > MINIMUM_BATTERY_LEVEL
                    && drone.getBatteryLevel()
                    >= requiredBattery;

            // Select only suitable drones
            if (weightSuitable
                    && rangeSuitable
                    && batterySuitable) {

                // Calculate remaining battery after delivery
                double remainingBattery =
                        drone.getBatteryLevel() - energy;

                // Choose drone with lowest sufficient battery
                if (remainingBattery < lowestRemainingBattery) {

                    lowestRemainingBattery = remainingBattery;

                    selectedDrone = drone;
                }
            }
        }

        // =====================================================
        // NO SUITABLE DRONE
        // =====================================================

        if (selectedDrone == null) {

            throw new RuntimeException(
                    "No suitable drone available. "
                    + "Drones must have more than "
                    + MINIMUM_BATTERY_LEVEL
                    + "% battery and enough energy for the delivery.");
        }

        // =====================================================
        // ASSIGN SELECTED DRONE
        // =====================================================

        delivery.setDrone(selectedDrone);

        delivery.setStatus("ASSIGNED");

        selectedDrone.setStatus("BUSY");

        // Save drone and delivery
        droneRepository.saveAndFlush(selectedDrone);

        return deliveryRepository.saveAndFlush(delivery);
    }
}
