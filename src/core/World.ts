import { World, WorldConfig, AgentTraits } from '../types/index.js';
import { SeededRandom } from '../utils/random.js';

export function allocateWorld(maxAgents: number, gridSize: number, seed: number): World {
  return {
    positions: new Float32Array(maxAgents * 2),
    velocities: new Float32Array(maxAgents * 2),
    energy: new Float32Array(maxAgents),
    age: new Uint32Array(maxAgents),
    traits: new Array(maxAgents),
    alive: new Uint8Array(maxAgents),
    agentCount: 0,
    maxAgents,
    gridSize,
    tick: 0,
    seed,
  };
}

function createRandomTraits(rng: SeededRandom, baseMetabolism: number, baseMutationRate: number): AgentTraits {
  return {
    metabolism: rng.nextFloat(baseMetabolism * 0.5, baseMetabolism * 1.5),
    reproductionThreshold: rng.nextFloat(150, 250),
    perceptionRadius: rng.nextFloat(10, 30),
    cooperationBias: rng.nextFloat(0, 1),
    mutationRate: baseMutationRate,
  };
}

export function createWorld(config: WorldConfig): World {
  const world = allocateWorld(config.maxAgents, config.gridSize, config.seed);
  const rng = new SeededRandom(config.seed);

  // Initialize agents with random positions and traits
  for (let i = 0; i < config.initialPopulation; i++) {
    world.positions[i * 2] = rng.nextFloat(0, config.gridSize);
    world.positions[i * 2 + 1] = rng.nextFloat(0, config.gridSize);
    world.velocities[i * 2] = rng.nextFloat(-1, 1);
    world.velocities[i * 2 + 1] = rng.nextFloat(-1, 1);
    world.energy[i] = rng.nextFloat(100, 150);
    world.age[i] = 0;
    world.traits[i] = createRandomTraits(rng, config.baseMetabolism, config.baseMutationRate);
    world.alive[i] = 1;
  }

  world.agentCount = config.initialPopulation;
  return world;
}

export function mutateTraits(parent: AgentTraits, rng: SeededRandom): AgentTraits {
  const mutationAmount = 0.1; // 10% variation
  
  return {
    metabolism: Math.max(0.01, parent.metabolism * rng.nextFloat(1 - mutationAmount, 1 + mutationAmount)),
    reproductionThreshold: Math.max(100, parent.reproductionThreshold * rng.nextFloat(1 - mutationAmount, 1 + mutationAmount)),
    perceptionRadius: Math.max(5, Math.min(50, parent.perceptionRadius * rng.nextFloat(1 - mutationAmount, 1 + mutationAmount))),
    cooperationBias: Math.max(0, Math.min(1, parent.cooperationBias + rng.nextFloat(-mutationAmount, mutationAmount))),
    mutationRate: parent.mutationRate,
  };
}

export function addAgent(
  world: World,
  x: number,
  y: number,
  vx: number,
  vy: number,
  energy: number,
  traits: AgentTraits
): boolean {
  // Find a dead agent slot to reuse, or add to the end if under capacity
  let index = -1;
  
  // Try to find a dead agent slot
  for (let i = 0; i < world.agentCount; i++) {
    if (!world.alive[i]) {
      index = i;
      break;
    }
  }
  
  // If no dead slot found and we're not at max capacity, use the next slot
  if (index === -1) {
    if (world.agentCount >= world.maxAgents) {
      return false; // World is full
    }
    index = world.agentCount;
    world.agentCount++;
  }

  world.positions[index * 2] = x;
  world.positions[index * 2 + 1] = y;
  world.velocities[index * 2] = vx;
  world.velocities[index * 2 + 1] = vy;
  world.energy[index] = energy;
  world.age[index] = 0;
  world.traits[index] = traits;
  world.alive[index] = 1;

  return true;
}
