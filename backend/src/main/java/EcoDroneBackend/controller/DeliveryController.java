
package EcoDroneBackend.controller;

import EcoDroneBackend.entity.Delivery;
import EcoDroneBackend.entity.Drone;
import EcoDroneBackend.repository.DeliveryRepository;
import EcoDroneBackend.repository.DroneRepository;
import EcoDroneBackend.service.DeliveryService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RestController
@RequestMapping("/api/deliveries")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175"
})
public class DeliveryController {

    private final DeliveryRepository deliveryRepository;
    private final DroneRepository droneRepository;
    private final DeliveryService deliveryService;

    public DeliveryController(
            DeliveryRepository deliveryRepository,
            DroneRepository droneRepository,
            DeliveryService deliveryService) {

        this.deliveryRepository = deliveryRepository;
        this.droneRepository = droneRepository;
        this.deliveryService = deliveryService;
    }

    // Create a new delivery
    @PostMapping
    public ResponseEntity<?> createDelivery(
            @RequestBody Delivery delivery) {

        delivery.setStatus("PENDING");

        Delivery savedDelivery =
                deliveryRepository.save(delivery);

        return ResponseEntity.ok(savedDelivery);
    }

    // Get all deliveries
    @GetMapping
    public ResponseEntity<List<Delivery>> getAllDeliveries() {

        return ResponseEntity.ok(
                deliveryRepository.findAll()
        );
    }

    // Get delivery by ID
    @GetMapping("/{id}")
    public ResponseEntity<Delivery> getDeliveryById(
            @PathVariable Long id) {

        return deliveryRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Automatically assign a suitable drone
    @PostMapping("/{id}/assign-drone")
    public ResponseEntity<?> assignDrone(
            @PathVariable Long id) {

        try {
            Delivery delivery =
                    deliveryService.assignDrone(id);

            return ResponseEntity.ok(delivery);

        } catch (RuntimeException e) {
            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }

    // Start delivery
    @PostMapping("/{id}/start")
    public ResponseEntity<?> startDelivery(
            @PathVariable Long id) {

        Delivery delivery =
                deliveryRepository.findById(id)
                        .orElse(null);

        if (delivery == null) {
            return ResponseEntity.notFound().build();
        }

        if (!"ASSIGNED".equals(delivery.getStatus())) {
            return ResponseEntity.badRequest()
                    .body("Only assigned deliveries can be started.");
        }

        if (delivery.getDrone() == null) {
            return ResponseEntity.badRequest()
                    .body("No drone is assigned to this delivery.");
        }

        delivery.setStatus("IN_TRANSIT");

        return ResponseEntity.ok(
                deliveryRepository.save(delivery)
        );
    }

    // Complete delivery, update battery and release drone
    @Transactional
    @PostMapping("/{id}/complete")
    public ResponseEntity<?> completeDelivery(
            @PathVariable Long id) {

        Delivery delivery =
                deliveryRepository.findById(id)
                        .orElse(null);

        if (delivery == null) {
            return ResponseEntity.notFound().build();
        }

        if (!"IN_TRANSIT".equals(delivery.getStatus())) {
            return ResponseEntity.badRequest()
                    .body("Only in-transit deliveries can be completed.");
        }

        Drone drone = delivery.getDrone();

        if (drone == null) {
            return ResponseEntity.badRequest()
                    .body("No drone is assigned to this delivery.");
        }

        if (delivery.getEstimatedEnergy() == null) {
            return ResponseEntity.badRequest()
                    .body("Estimated battery consumption is missing.");
        }

        if (drone.getBatteryLevel() == null) {
            return ResponseEntity.badRequest()
                    .body("Drone battery level is missing.");
        }

        // Calculate remaining battery
        double remainingBattery =
                drone.getBatteryLevel()
                        - delivery.getEstimatedEnergy();

        // Prevent negative battery
        remainingBattery = Math.max(0, remainingBattery);

        // Round battery percentage
        remainingBattery =
                Math.round(remainingBattery * 100.0) / 100.0;

        // Update drone battery
        drone.setBatteryLevel(remainingBattery);

        // Release drone
        drone.setStatus("AVAILABLE");

        // Update delivery status
        delivery.setStatus("DELIVERED");

        // Save changes
        droneRepository.save(drone);

        return ResponseEntity.ok(
                deliveryRepository.save(delivery)
        );
    }
}
