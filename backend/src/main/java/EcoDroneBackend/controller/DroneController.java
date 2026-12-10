package EcoDroneBackend.controller;

import EcoDroneBackend.entity.Drone;
import EcoDroneBackend.service.DroneService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/drones")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175"
})
public class DroneController {

    private final DroneService droneService;

    public DroneController(DroneService droneService) {
        this.droneService = droneService;
    }

    // Get all drones
    @GetMapping
    public ResponseEntity<List<Drone>> getAllDrones() {
        return ResponseEntity.ok(droneService.getAllDrones());
    }

    // Create drone
    @PostMapping
    public ResponseEntity<Drone> createDrone(@RequestBody Drone drone) {
        return ResponseEntity.ok(droneService.createDrone(drone));
    }

    // Get low-battery drones
    @GetMapping("/low-battery")
    public ResponseEntity<List<Drone>> getLowBatteryDrones() {
        return ResponseEntity.ok(
                droneService.getLowBatteryDrones()
        );
    }

    // Get critical-battery drones
    @GetMapping("/critical-battery")
    public ResponseEntity<List<Drone>> getCriticalBatteryDrones() {
        return ResponseEntity.ok(
                droneService.getCriticalBatteryDrones()
        );
    }

    // Update battery health
    @PutMapping("/{id}/battery-health")
    public ResponseEntity<Drone> updateBatteryHealth(
            @PathVariable Long id,
            @RequestParam Double health) {

        return ResponseEntity.ok(
                droneService.updateBatteryHealth(id, health)
        );
    }
}