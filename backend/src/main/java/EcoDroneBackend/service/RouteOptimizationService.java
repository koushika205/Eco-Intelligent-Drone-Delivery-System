
package EcoDroneBackend.service;

import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class RouteOptimizationService {

    public static class Node {
        public int x;
        public int y;
        public double gCost;
        public double hCost;
        public double fCost;
        public Node parent;

        public Node(int x, int y, double gCost,
                    double hCost, Node parent) {
            this.x = x;
            this.y = y;
            this.gCost = gCost;
            this.hCost = hCost;
            this.fCost = gCost + hCost;
            this.parent = parent;
        }
    }

    public List<int[]> findOptimizedPath(
            int startX, int startY,
            int endX, int endY,
            int gridWidth, int gridHeight,
            Set<String> obstacles) {

        if (gridWidth <= 0 || gridHeight <= 0) {
            throw new IllegalArgumentException(
                    "Grid dimensions must be positive");
        }

        if (!isInside(startX, startY, gridWidth, gridHeight)
                || !isInside(endX, endY, gridWidth, gridHeight)) {
            throw new IllegalArgumentException(
                    "Start or destination is outside the grid");
        }

        if (obstacles == null) {
            obstacles = new HashSet<>();
        }

        if (obstacles.contains(key(startX, startY))
                || obstacles.contains(key(endX, endY))) {
            return new ArrayList<>();
        }

        PriorityQueue<Node> openList =
                new PriorityQueue<>(
                        Comparator.comparingDouble(n -> n.fCost));

        Set<String> closedList = new HashSet<>();
        Map<String, Double> gScore = new HashMap<>();

        Node start = new Node(
                startX, startY, 0,
                heuristic(startX, startY, endX, endY),
                null);

        openList.add(start);
        gScore.put(key(startX, startY), 0.0);

        int[][] directions = {
                {1, 0}, {-1, 0},
                {0, 1}, {0, -1}
        };

        while (!openList.isEmpty()) {

            Node current = openList.poll();
            String currentKey = key(current.x, current.y);

            if (current.gCost > gScore.getOrDefault(
                    currentKey, Double.POSITIVE_INFINITY)) {
                continue;
            }

            if (current.x == endX && current.y == endY) {
                return reconstructPath(current);
            }

            closedList.add(currentKey);

            for (int[] direction : directions) {

                int newX = current.x + direction[0];
                int newY = current.y + direction[1];

                if (!isInside(newX, newY, gridWidth, gridHeight)) {
                    continue;
                }

                String neighbourKey = key(newX, newY);

                if (obstacles.contains(neighbourKey)
                        || closedList.contains(neighbourKey)) {
                    continue;
                }

                double newG = current.gCost + 1;

                if (newG < gScore.getOrDefault(
                        neighbourKey, Double.POSITIVE_INFINITY)) {

                    gScore.put(neighbourKey, newG);

                    Node neighbour = new Node(
                            newX, newY, newG,
                            heuristic(newX, newY, endX, endY),
                            current);

                    openList.add(neighbour);
                }
            }
        }

        return new ArrayList<>();
    }

    private boolean isInside(int x, int y,
                             int width, int height) {
        return x >= 0 && y >= 0
                && x < width && y < height;
    }

    private double heuristic(int x1, int y1,
                             int x2, int y2) {
        return Math.abs(x1 - x2) + Math.abs(y1 - y2);
    }

    private String key(int x, int y) {
        return x + "," + y;
    }

    private List<int[]> reconstructPath(Node destination) {

        List<int[]> path = new ArrayList<>();
        Node current = destination;

        while (current != null) {
            path.add(new int[]{current.x, current.y});
            current = current.parent;
        }

        Collections.reverse(path);
        return path;
    }
}
