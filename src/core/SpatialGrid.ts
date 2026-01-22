import { World } from '../types/index.js';

// Spatial partitioning system for efficient neighbor queries
// Uses uniform grid with spatial hashing for O(n) neighbor lookups instead of O(n²)
export class SpatialGrid {
  private grid: Map<number, number[]>;
  private cellSize: number;

  constructor(cellSize: number = 30) {
    this.grid = new Map();
    this.cellSize = cellSize;
  }

  // Hash position to grid cell using spatial hashing
  private hash(x: number, y: number): number {
    const gx = Math.floor(x / this.cellSize);
    const gy = Math.floor(y / this.cellSize);
    // Simple spatial hash function
    return (gx * 73856093) ^ (gy * 19349663);
  }

  // Rebuild the entire grid from world state
  // This is faster than incremental updates for dynamic simulations
  rebuild(world: World): void {
    this.grid.clear();

    for (let i = 0; i < world.agentCount; i++) {
      if (!world.alive[i]) continue;

      const x = world.positions[i * 2];
      const y = world.positions[i * 2 + 1];
      const cellKey = this.hash(x, y);

      let cell = this.grid.get(cellKey);
      if (!cell) {
        cell = [];
        this.grid.set(cellKey, cell);
      }
      cell.push(i);
    }
  }

  // Query all agents within a radius of a point
  queryRadius(x: number, y: number, radius: number): number[] {
    const results: number[] = [];
    // Note: For future distance filtering, use: radiusSquared = radius * radius

    // Calculate bounding box in grid space
    const minX = Math.floor((x - radius) / this.cellSize);
    const maxX = Math.floor((x + radius) / this.cellSize);
    const minY = Math.floor((y - radius) / this.cellSize);
    const maxY = Math.floor((y + radius) / this.cellSize);

    // Check all cells in bounding box
    for (let gx = minX; gx <= maxX; gx++) {
      for (let gy = minY; gy <= maxY; gy++) {
        const cellKey = (gx * 73856093) ^ (gy * 19349663);
        const cell = this.grid.get(cellKey);
        
        if (cell) {
          results.push(...cell);
        }
      }
    }

    return results;
  }

  // Get all agents in the same cell as the given position
  queryCell(x: number, y: number): number[] {
    const cellKey = this.hash(x, y);
    return this.grid.get(cellKey) || [];
  }

  // Get the cell key for a position (useful for grouping)
  getCellKey(x: number, y: number): number {
    return this.hash(x, y);
  }

  // Get statistics about the grid
  getStats(): { cellCount: number; avgAgentsPerCell: number; maxAgentsInCell: number } {
    let totalAgents = 0;
    let maxAgents = 0;

    for (const cell of this.grid.values()) {
      const count = cell.length;
      totalAgents += count;
      maxAgents = Math.max(maxAgents, count);
    }

    return {
      cellCount: this.grid.size,
      avgAgentsPerCell: this.grid.size > 0 ? totalAgents / this.grid.size : 0,
      maxAgentsInCell: maxAgents,
    };
  }
}
