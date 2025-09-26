# 🏙️ Shortest Path Visualizer with A\* Algorithm

This project demonstrates A Pathfinding\* integrated with Three.js for real-time 3D visualization.
You can place or remove buildings on a grid and let the algorithm find the shortest possible path for a bike to travel from the start cell to the goal.

## 🚀Features

### 🖱️Interactive Controls

Left Click → Place a building (marks the cell as blocked).
Right Click → Remove a building (frees the cell).

### 📍 Pathfinding

Grid updates dynamically when obstacles are added or removed.
Uses PathFinding.js
- A\* algorithm

### 🏍️ Smooth Movement

Bike follows the calculated path.
Catmull-Rom curves are used to generate smooth turns.

### 🔄 Reset Anytime

Clear all buildings and the bike with one button to start over.

## 🏗️ Tech Stack

**Three.js** → 3D rendering & scene management
**PathFinding.js** → A\* algorithm implementation
**GSAP** → Smooth animation handling
**JavaScript (ES6)** → Core logic

## ⚡ How It Works

### Grid Setup

A 16×20 grid is created where each cell is initially walkable (0).

### Placing Buildings

Clicking a cell places a building and updates the matrix (1 = blocked).

### Pathfinding

Press Start → Runs A\* search on the matrix.
If a path exists, a CurvedPath is created and the bike follows it.
If no path exists, an alert shows: NO REACHABLE PATH EXISTS.

### Reset

Clears bike, buildings, and path.
Resets the grid to all walkable cells (0).

## 🔮 Future Improvements

🚧 Multiple start & end points
🚧 Dynamic Grid
🚧 Other Pathfinding Algorithms
