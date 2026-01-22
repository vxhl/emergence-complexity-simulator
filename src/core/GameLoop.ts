import { World } from '../types/index.js';
import { SimulationEngine } from './SimulationEngine.js';
import { SpatialGrid } from './SpatialGrid.js';
import { Renderer } from '../rendering/Renderer.js';

export class GameLoop {
  private world: World;
  private simulationEngine: SimulationEngine;
  private spatialGrid: SpatialGrid;
  private renderer: Renderer;
  
  private accumulator: number = 0;
  private readonly TICK_RATE: number = 1 / 30; // 30 ticks per second
  private lastTime: number = 0;
  private speed: number = 1.0;
  private paused: boolean = false;
  private animationFrameId: number | null = null;

  // FPS tracking
  private fpsFrames: number = 0;
  private fpsLastTime: number = 0;
  private currentFps: number = 0;

  // Callbacks
  private onMetricsUpdate?: (metrics: GameMetrics) => void;

  constructor(
    world: World,
    simulationEngine: SimulationEngine,
    spatialGrid: SpatialGrid,
    renderer: Renderer
  ) {
    this.world = world;
    this.simulationEngine = simulationEngine;
    this.spatialGrid = spatialGrid;
    this.renderer = renderer;
  }

  start(): void {
    this.lastTime = performance.now();
    this.fpsLastTime = this.lastTime;
    this.loop(this.lastTime);
  }

  stop(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  togglePause(): void {
    this.paused = !this.paused;
  }

  isPaused(): boolean {
    return this.paused;
  }

  setSpeed(speed: number): void {
    this.speed = Math.max(0.1, Math.min(10, speed));
  }

  getSpeed(): number {
    return this.speed;
  }

  setMetricsCallback(callback: (metrics: GameMetrics) => void): void {
    this.onMetricsUpdate = callback;
  }

  private loop(currentTime: number): void {
    this.animationFrameId = requestAnimationFrame((time) => this.loop(time));

    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    // Update FPS counter
    this.fpsFrames++;
    if (currentTime - this.fpsLastTime >= 1000) {
      this.currentFps = Math.round((this.fpsFrames * 1000) / (currentTime - this.fpsLastTime));
      this.fpsFrames = 0;
      this.fpsLastTime = currentTime;
    }

    if (!this.paused) {
      this.accumulator += deltaTime * this.speed;

      // Fixed timestep simulation
      let ticksThisFrame = 0;
      const maxTicksPerFrame = 10; // Prevent spiral of death

      while (this.accumulator >= this.TICK_RATE && ticksThisFrame < maxTicksPerFrame) {
        this.simulationEngine.tick(this.world, this.spatialGrid);
        this.accumulator -= this.TICK_RATE;
        ticksThisFrame++;
      }

      // If we're way behind, reset accumulator
      if (this.accumulator > this.TICK_RATE * 5) {
        this.accumulator = 0;
      }
    }

    // Render at display refresh rate (typically 60 FPS)
    this.renderer.render(this.world, this.spatialGrid);

    // Update metrics
    if (this.onMetricsUpdate) {
      this.onMetricsUpdate(this.calculateMetrics());
    }
  }

  private calculateMetrics(): GameMetrics {
    let aliveCount = 0;
    let totalEnergy = 0;
    const metabolisms: number[] = [];
    const cooperationBiases: number[] = [];

    for (let i = 0; i < this.world.agentCount; i++) {
      if (this.world.alive[i]) {
        aliveCount++;
        totalEnergy += this.world.energy[i];
        metabolisms.push(this.world.traits[i].metabolism);
        cooperationBiases.push(this.world.traits[i].cooperationBias);
      }
    }

    const avgEnergy = aliveCount > 0 ? totalEnergy / aliveCount : 0;
    const diversity = this.calculateVariance(metabolisms);
    const avgCooperation = aliveCount > 0 
      ? cooperationBiases.reduce((sum, val) => sum + val, 0) / aliveCount 
      : 0;

    return {
      population: aliveCount,
      tick: this.world.tick,
      avgEnergy: Math.round(avgEnergy * 10) / 10,
      diversity: Math.round(diversity * 1000) / 1000,
      avgCooperation: Math.round(avgCooperation * 100) / 100,
      fps: this.currentFps,
    };
  }

  private calculateVariance(values: number[]): number {
    if (values.length === 0) return 0;
    
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    const variance = squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
    
    return Math.sqrt(variance); // Return standard deviation
  }

  getWorld(): World {
    return this.world;
  }

  getRenderer(): Renderer {
    return this.renderer;
  }
}

export interface GameMetrics {
  population: number;
  tick: number;
  avgEnergy: number;
  diversity: number;
  avgCooperation: number;
  fps: number;
}
