import { World, SimulationParameters } from '../types/index.js';
import { SpatialGrid } from './SpatialGrid.js';
import { SeededRandom } from '../utils/random.js';
import { addAgent, mutateTraits } from './World.js';

export class SimulationEngine {
  private rng: SeededRandom;
  private parameters: SimulationParameters;

  constructor(seed: number) {
    this.rng = new SeededRandom(seed);
    this.parameters = {
      baseMetabolism: 0.1,
      mutationRate: 0.1,
      energyPerCell: 50,  // Total energy available per cell per tick
      movementCost: 0.05,
      reproductionCost: 0.6, // Fraction of energy given to offspring
    };
  }

  updateParameters(params: Partial<SimulationParameters>): void {
    this.parameters = { ...this.parameters, ...params };
  }

  tick(world: World, spatialGrid: SpatialGrid): void {
    // Update RNG seed based on tick for determinism
    this.rng = new SeededRandom(world.seed + world.tick);

    // 1. Apply metabolism (energy decay)
    this.applyMetabolism(world);

    // 2. Movement (random walk with energy cost)
    this.moveAgents(world);

    // 3. Interactions (resource gathering and sharing)
    this.processInteractions(world, spatialGrid);

    // 4. Reproduction
    this.reproduce(world);

    // 5. Death (remove agents with no energy)
    this.cullDead(world);

    // 6. Rebuild spatial grid for next tick
    spatialGrid.rebuild(world);

    world.tick++;
  }

  private applyMetabolism(world: World): void {
    for (let i = 0; i < world.agentCount; i++) {
      if (!world.alive[i]) continue;

      const metabolism = world.traits[i].metabolism * this.parameters.baseMetabolism;
      world.energy[i] -= metabolism;
      world.age[i]++;
    }
  }

  private moveAgents(world: World): void {
    const gridSize = world.gridSize;

    for (let i = 0; i < world.agentCount; i++) {
      if (!world.alive[i]) continue;

      // Add random perturbation to velocity (random walk)
      world.velocities[i * 2] += this.rng.nextFloat(-0.5, 0.5);
      world.velocities[i * 2 + 1] += this.rng.nextFloat(-0.5, 0.5);

      // Limit velocity
      const maxSpeed = 2.0;
      const vx = world.velocities[i * 2];
      const vy = world.velocities[i * 2 + 1];
      const speed = Math.sqrt(vx * vx + vy * vy);
      
      if (speed > maxSpeed) {
        world.velocities[i * 2] = (vx / speed) * maxSpeed;
        world.velocities[i * 2 + 1] = (vy / speed) * maxSpeed;
      }

      // Update position
      world.positions[i * 2] += world.velocities[i * 2];
      world.positions[i * 2 + 1] += world.velocities[i * 2 + 1];

      // Wrap around edges (toroidal topology)
      if (world.positions[i * 2] < 0) world.positions[i * 2] += gridSize;
      if (world.positions[i * 2] >= gridSize) world.positions[i * 2] -= gridSize;
      if (world.positions[i * 2 + 1] < 0) world.positions[i * 2 + 1] += gridSize;
      if (world.positions[i * 2 + 1] >= gridSize) world.positions[i * 2 + 1] -= gridSize;

      // Movement costs energy
      world.energy[i] -= this.parameters.movementCost;
    }
  }

  private processInteractions(world: World, spatialGrid: SpatialGrid): void {
    // Track which cells have been processed to avoid double-counting
    const processedCells = new Set<number>();

    for (let i = 0; i < world.agentCount; i++) {
      if (!world.alive[i]) continue;

      const x = world.positions[i * 2];
      const y = world.positions[i * 2 + 1];
      const cellKey = spatialGrid.getCellKey(x, y);

      // Skip if this cell has already been processed
      if (processedCells.has(cellKey)) continue;
      processedCells.add(cellKey);

      // Get all agents in this cell
      const agentsInCell = spatialGrid.queryCell(x, y);
      if (agentsInCell.length === 0) continue;

      // Filter for alive agents
      const aliveAgents = agentsInCell.filter(idx => world.alive[idx]);
      if (aliveAgents.length === 0) continue;

      // Distribute energy among agents based on cooperation
      const totalEnergy = this.parameters.energyPerCell;
      
      // Calculate total cooperation bias in the cell
      let totalCooperation = 0;
      for (const agentIdx of aliveAgents) {
        totalCooperation += world.traits[agentIdx].cooperationBias;
      }

      // Distribute energy: cooperative agents share more equally
      if (totalCooperation > 0) {
        // Cooperative distribution
        for (const agentIdx of aliveAgents) {
          const cooperation = world.traits[agentIdx].cooperationBias;
          const share = (totalEnergy / aliveAgents.length) * (0.5 + 0.5 * cooperation);
          world.energy[agentIdx] += share;
        }
      } else {
        // Competitive distribution (random)
        const luckyAgent = aliveAgents[Math.floor(this.rng.next() * aliveAgents.length)];
        world.energy[luckyAgent] += totalEnergy;
      }
    }
  }

  private reproduce(world: World): void {
    // Collect agents that can reproduce (prevents modification during iteration)
    const reproducingAgents: number[] = [];

    for (let i = 0; i < world.agentCount; i++) {
      if (!world.alive[i]) continue;
      
      const traits = world.traits[i];
      if (world.energy[i] >= traits.reproductionThreshold) {
        reproducingAgents.push(i);
      }
    }

    // Process reproduction
    for (const parentIdx of reproducingAgents) {
      if (!world.alive[parentIdx]) continue; // May have died during this tick

      const parent = world.traits[parentIdx];
      const parentEnergy = world.energy[parentIdx];
      const parentX = world.positions[parentIdx * 2];
      const parentY = world.positions[parentIdx * 2 + 1];

      // Check if mutation occurs
      const shouldMutate = this.rng.next() < parent.mutationRate * this.parameters.mutationRate;
      const childTraits = shouldMutate ? mutateTraits(parent, this.rng) : { ...parent };

      // Energy split
      const childEnergy = parentEnergy * this.parameters.reproductionCost;
      world.energy[parentIdx] = parentEnergy - childEnergy;

      // Spawn child near parent with slight offset
      const offsetX = this.rng.nextFloat(-5, 5);
      const offsetY = this.rng.nextFloat(-5, 5);
      const childX = parentX + offsetX;
      const childY = parentY + offsetY;

      // Random initial velocity for child
      const childVx = this.rng.nextFloat(-1, 1);
      const childVy = this.rng.nextFloat(-1, 1);

      addAgent(world, childX, childY, childVx, childVy, childEnergy, childTraits);
    }
  }

  private cullDead(world: World): void {
    for (let i = 0; i < world.agentCount; i++) {
      if (world.alive[i] && world.energy[i] <= 0) {
        world.alive[i] = 0;
      }
    }
  }

  getParameters(): SimulationParameters {
    return { ...this.parameters };
  }
}
