import { World } from '../types/index.js';
import { SpatialGrid } from '../core/SpatialGrid.js';

export class Renderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private showHeatmap: boolean = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get 2D context');
    }
    this.ctx = ctx;
  }

  toggleHeatmap(): void {
    this.showHeatmap = !this.showHeatmap;
  }

  render(world: World, spatialGrid: SpatialGrid): void {
    // Clear canvas
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.showHeatmap) {
      this.renderHeatmap(world, spatialGrid);
    } else {
      this.renderAgents(world);
    }
  }

  private renderAgents(world: World): void {
    const scale = this.canvas.width / world.gridSize;

    for (let i = 0; i < world.agentCount; i++) {
      if (!world.alive[i]) continue;

      const x = world.positions[i * 2] * scale;
      const y = world.positions[i * 2 + 1] * scale;
      const energy = world.energy[i];

      // Color based on energy level (blue = low, green = medium, red = high)
      const color = this.energyToColor(energy);
      this.ctx.fillStyle = color;

      // Size based on energy
      const size = Math.max(1, Math.min(4, energy / 50));
      this.ctx.fillRect(x - size / 2, y - size / 2, size, size);
    }
  }

  private renderHeatmap(world: World, spatialGrid: SpatialGrid): void {
    const cellSize = 30; // Match SpatialGrid cell size
    const scale = this.canvas.width / world.gridSize;
    const cellSizePixels = cellSize * scale;

    // Create a density map
    const densityMap = new Map<number, number>();
    
    for (let i = 0; i < world.agentCount; i++) {
      if (!world.alive[i]) continue;

      const x = world.positions[i * 2];
      const y = world.positions[i * 2 + 1];
      const cellKey = spatialGrid.getCellKey(x, y);
      
      densityMap.set(cellKey, (densityMap.get(cellKey) || 0) + 1);
    }

    // Find max density for normalization
    let maxDensity = 1;
    for (const density of densityMap.values()) {
      maxDensity = Math.max(maxDensity, density);
    }

    // Render density heatmap
    const gridCells = Math.ceil(world.gridSize / cellSize);
    for (let gx = 0; gx < gridCells; gx++) {
      for (let gy = 0; gy < gridCells; gy++) {
        const cellKey = (gx * 73856093) ^ (gy * 19349663);
        const density = densityMap.get(cellKey) || 0;
        
        if (density > 0) {
          const intensity = density / maxDensity;
          const color = this.heatmapColor(intensity);
          this.ctx.fillStyle = color;
          
          const px = gx * cellSizePixels;
          const py = gy * cellSizePixels;
          this.ctx.fillRect(px, py, cellSizePixels, cellSizePixels);
        }
      }
    }

    // Render agents on top
    this.ctx.globalAlpha = 0.6;
    this.renderAgents(world);
    this.ctx.globalAlpha = 1.0;
  }

  private energyToColor(energy: number): string {
    // Map energy to color gradient
    // 0-50: blue -> cyan
    // 50-150: cyan -> green
    // 150-250: green -> yellow
    // 250+: yellow -> red

    if (energy < 50) {
      const t = energy / 50;
      const r = 0;
      const g = Math.floor(t * 128);
      const b = Math.floor(128 + t * 127);
      return `rgb(${r}, ${g}, ${b})`;
    } else if (energy < 150) {
      const t = (energy - 50) / 100;
      const r = 0;
      const g = Math.floor(128 + t * 127);
      const b = Math.floor(255 - t * 255);
      return `rgb(${r}, ${g}, ${b})`;
    } else if (energy < 250) {
      const t = (energy - 150) / 100;
      const r = Math.floor(t * 255);
      const g = 255;
      const b = 0;
      return `rgb(${r}, ${g}, ${b})`;
    } else {
      const t = Math.min((energy - 250) / 100, 1);
      const r = 255;
      const g = Math.floor(255 - t * 128);
      const b = 0;
      return `rgb(${r}, ${g}, ${b})`;
    }
  }

  private heatmapColor(intensity: number): string {
    // Intensity from 0 to 1
    // 0: transparent
    // 0.5: blue
    // 0.75: purple
    // 1.0: red

    if (intensity < 0.5) {
      const t = intensity * 2;
      const r = 0;
      const g = 0;
      const b = Math.floor(t * 255);
      const a = t * 0.5;
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    } else if (intensity < 0.75) {
      const t = (intensity - 0.5) * 4;
      const r = Math.floor(t * 255);
      const g = 0;
      const b = 255;
      const a = 0.5 + t * 0.25;
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    } else {
      const t = (intensity - 0.75) * 4;
      const r = 255;
      const g = 0;
      const b = Math.floor(255 - t * 255);
      const a = 0.75 + t * 0.25;
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    }
  }
}
