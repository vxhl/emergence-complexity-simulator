import { WorldFactory } from './core/WorldFactory.js';
import { SimulationEngine } from './core/SimulationEngine.js';
import { SpatialGrid } from './core/SpatialGrid.js';
import { Renderer } from './rendering/Renderer.js';
import { GameLoop } from './core/GameLoop.js';
import { UIController } from './ui/UIController.js';

// Initialize the application
function init() {
  console.log('Initializing Emergence + Complexity Simulator...');

  // Get canvas element
  const canvas = document.getElementById('simulation-canvas') as HTMLCanvasElement;
  if (!canvas) {
    throw new Error('Canvas element not found');
  }

  // Create world
  console.log('Creating world...');
  const world = WorldFactory.createDefault();
  console.log(`World created with ${world.agentCount} agents`);

  // Create systems
  const spatialGrid = new SpatialGrid();
  const simulationEngine = new SimulationEngine(world.seed);
  const renderer = new Renderer(canvas);

  // Initial spatial grid build
  spatialGrid.rebuild(world);

  // Create game loop
  const gameLoop = new GameLoop(world, simulationEngine, spatialGrid, renderer);

  // Create UI controller
  const uiController = new UIController(gameLoop, simulationEngine);

  // Start the simulation
  console.log('Starting simulation...');
  gameLoop.start();

  console.log('Simulation running!');

  // Expose to window for debugging
  (window as any).game = {
    gameLoop,
    world,
    spatialGrid,
    simulationEngine,
    renderer,
    uiController,
  };
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
