
package EcoDroneBackend.controller;

import EcoDroneBackend.service.RouteOptimizationService;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/routes")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175"
})
public class RouteController {

    private final RouteOptimizationService routeService;

    public RouteController(RouteOptimizationService routeService) {
        this.routeService = routeService;
    }

    @PostMapping("/optimize")
    public Map<String, Object> optimizeRoute(
            @RequestBody Map<String, Object> request) {

        int startX = (int) request.get("startX");
        int startY = (int) request.get("startY");
        int endX = (int) request.get("endX");
        int endY = (int) request.get("endY");

        int gridWidth = (int) request.get("gridWidth");
        int gridHeight = (int) request.get("gridHeight");

        Set<String> obstacles = new HashSet<>();

        Object obstacleData = request.get("obstacles");

        if (obstacleData instanceof List<?>) {
            for (Object item : (List<?>) obstacleData) {
                obstacles.add(item.toString());
            }
        }

        List<int[]> path = routeService.findOptimizedPath(
                startX, startY,
                endX, endY,
                gridWidth, gridHeight,
                obstacles
        );

        Map<String, Object> response = new HashMap<>();

        response.put("path", path);
        response.put("pathFound", !path.isEmpty());
        response.put("totalSteps",
                path.isEmpty() ? 0 : path.size() - 1);

        return response;
    }
}
