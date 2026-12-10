package EcoDroneBackend.service;

import EcoDroneBackend.entity.Drone;
import EcoDroneBackend.repository.DroneRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DroneService {

    private final DroneRepository droneRepository;

    public DroneService(DroneRepository droneRepository) {
        this.droneRepository = droneRepository;
    }

    // Get all drones with battery monitoring
    public List<Drone> getAllDrones() {
        return droneRepository.findAll();
    }

    // Create a new drone
    public Drone createDrone(Drone drone) {

        if (drone.getStatus() == null || drone.getStatus().isBlank()) {
            drone.setStatus("AVAILABLE");
        }

        if (drone.getBatteryHealth() == null) {
            drone.setBatteryHealth(100.0);
        }

        return droneRepository.save(drone);
    }

    // Get low-battery drones
    public List<Drone> getLowBatteryDrones() {

        return droneRepository.findAll()
                .stream()
                .filter(drone ->
                        drone.getBatteryLevel() != null &&
                        drone.getBatteryLevel() < 40
                )
                .toList();
    }

    // Get critically low-battery drones
    public List<Drone> getCriticalBatteryDrones() {

        return droneRepository.findAll()
                .stream()
                .filter(drone ->
                        drone.getBatteryLevel() != null &&
                        drone.getBatteryLevel() < 10
                )
                .toList();
    }

    // Update battery health
    public Drone updateBatteryHealth(Long id, Double health) {

        Drone drone = droneRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Drone not found: " + id)
                );

        if (health == null || health < 0 || health > 100) {
            throw new IllegalArgumentException(
                    "Battery health must be between 0 and 100"
            );
        }

        drone.setBatteryHealth(health);

        return droneRepository.save(drone);
    }

    // Prevent assignment of critically low-battery drones
    public boolean canAssignDrone(Drone drone) {

        return drone.getBatteryLevel() != null
                && drone.getBatteryLevel() >= 20
                && drone.getBatteryHealth() != null
                && drone.getBatteryHealth() >= 50;
    }
}