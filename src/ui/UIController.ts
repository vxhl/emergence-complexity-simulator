import { GameLoop, GameMetrics } from '../core/GameLoop.js';
import { WorldFactory } from '../core/WorldFactory.js';
import { SimulationEngine } from '../core/SimulationEngine.js';
import { SpatialGrid } from '../core/SpatialGrid.js';
import { Renderer } from '../rendering/Renderer.js';

export class UIController {
  private gameLoop: GameLoop;
  private simulationEngine: SimulationEngine;

  // UI Elements
  private playPauseBtn: HTMLButtonElement;
  private speedSlider: HTMLInputElement;
  private speedValue: HTMLElement;
  private resetBtn: HTMLButtonElement;
  private heatmapBtn: HTMLButtonElement;
  private metabolismSlider: HTMLInputElement;
  private metabolismValue: HTMLElement;
  private mutationSlider: HTMLInputElement;
  private mutationValue: HTMLElement;

  // Metric displays
  private metricPopulation: HTMLElement;
  private metricTick: HTMLElement;
  private metricEnergy: HTMLElement;
  private metricDiversity: HTMLElement;
  private metricFps: HTMLElement;

  constructor(gameLoop: GameLoop, simulationEngine: SimulationEngine) {
    this.gameLoop = gameLoop;
    this.simulationEngine = simulationEngine;

    // Get UI elements
    this.playPauseBtn = this.getElement('play-pause-btn') as HTMLButtonElement;
    this.speedSlider = this.getElement('speed-slider') as HTMLInputElement;
    this.speedValue = this.getElement('speed-value');
    this.resetBtn = this.getElement('reset-btn') as HTMLButtonElement;
    this.heatmapBtn = this.getElement('heatmap-btn') as HTMLButtonElement;
    this.metabolismSlider = this.getElement('metabolism-slider') as HTMLInputElement;
    this.metabolismValue = this.getElement('metabolism-value');
    this.mutationSlider = this.getElement('mutation-slider') as HTMLInputElement;
    this.mutationValue = this.getElement('mutation-value');

    this.metricPopulation = this.getElement('metric-population');
    this.metricTick = this.getElement('metric-tick');
    this.metricEnergy = this.getElement('metric-energy');
    this.metricDiversity = this.getElement('metric-diversity');
    this.metricFps = this.getElement('metric-fps');

    this.setupEventListeners();
    this.updateSpeedDisplay();
  }

  private getElement(id: string): HTMLElement {
    const element = document.getElementById(id);
    if (!element) {
      throw new Error(`Element with id '${id}' not found`);
    }
    return element;
  }

  private setupEventListeners(): void {
    // Play/Pause button
    this.playPauseBtn.addEventListener('click', () => {
      this.gameLoop.togglePause();
      this.playPauseBtn.textContent = this.gameLoop.isPaused() ? 'Play' : 'Pause';
      this.playPauseBtn.classList.toggle('primary', !this.gameLoop.isPaused());
    });

    // Speed slider
    this.speedSlider.addEventListener('input', () => {
      const speeds = [0.25, 0.5, 1.0, 2.0, 10.0];
      const index = parseInt(this.speedSlider.value);
      const speed = speeds[index];
      this.gameLoop.setSpeed(speed);
      this.updateSpeedDisplay();
    });

    // Reset button
    this.resetBtn.addEventListener('click', () => {
      this.resetSimulation();
    });

    // Heatmap button
    this.heatmapBtn.addEventListener('click', () => {
      this.gameLoop.getRenderer().toggleHeatmap();
    });

    // Metabolism slider
    this.metabolismSlider.addEventListener('input', () => {
      const value = parseFloat(this.metabolismSlider.value);
      this.metabolismValue.textContent = value.toFixed(2);
      this.simulationEngine.updateParameters({ baseMetabolism: value });
    });

    // Mutation slider
    this.mutationSlider.addEventListener('input', () => {
      const value = parseFloat(this.mutationSlider.value);
      this.mutationValue.textContent = value.toFixed(2);
      this.simulationEngine.updateParameters({ mutationRate: value });
    });

    // Set up metrics callback
    this.gameLoop.setMetricsCallback((metrics) => {
      this.updateMetrics(metrics);
    });
  }

  private updateSpeedDisplay(): void {
    const speed = this.gameLoop.getSpeed();
    this.speedValue.textContent = `${speed}x`;
  }

  private updateMetrics(metrics: GameMetrics): void {
    this.metricPopulation.textContent = metrics.population.toString();
    this.metricTick.textContent = metrics.tick.toString();
    this.metricEnergy.textContent = metrics.avgEnergy.toFixed(1);
    this.metricDiversity.textContent = metrics.diversity.toFixed(3);
    this.metricFps.textContent = metrics.fps.toString();
  }

  private resetSimulation(): void {
    // Stop the current game loop
    this.gameLoop.stop();

    // Create a new world
    const newWorld = WorldFactory.createDefault();
    const newSpatialGrid = new SpatialGrid();
    const newSimulationEngine = new SimulationEngine(newWorld.seed);
    
    // Get the canvas and create new renderer
    const canvas = document.getElementById('simulation-canvas') as HTMLCanvasElement;
    const newRenderer = new Renderer(canvas);

    // Create new game loop
    const newGameLoop = new GameLoop(newWorld, newSimulationEngine, newSpatialGrid, newRenderer);
    
    // Update references
    this.gameLoop = newGameLoop;
    this.simulationEngine = newSimulationEngine;

    // Set up metrics callback
    this.gameLoop.setMetricsCallback((metrics) => {
      this.updateMetrics(metrics);
    });

    // Restart
    this.gameLoop.start();
    this.playPauseBtn.textContent = 'Pause';
    this.playPauseBtn.classList.add('primary');
  }
}
