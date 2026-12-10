package EcoDroneBackend.repository;

import EcoDroneBackend.entity.Drone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DroneRepository extends JpaRepository<Drone, Long> {

    List<Drone> findByStatus(String status);
}