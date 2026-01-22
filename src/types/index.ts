// Core type definitions for the emergence simulator

export interface AgentTraits {
  metabolism: number;           // Energy consumption per tick
  reproductionThreshold: number; // Energy needed to reproduce
  perceptionRadius: number;     // How far they can "see"
  cooperationBias: number;      // Likelihood to share resources (0-1)
  mutationRate: number;         // Trait mutation on reproduction (0-1)
}

export interface World {
  // Agent data (structure-of-arrays for performance)
  positions: Float32Array;      // [x0, y0, x1, y1, ...] packed
  velocities: Float32Array;     // [vx0, vy0, vx1, vy1, ...] packed
  energy: Float32Array;         // [e0, e1, e2, ...]
  age: Uint32Array;             // [age0, age1, ...]
  traits: AgentTraits[];        // [{metabolism, ...}, ...]
  alive: Uint8Array;            // [1, 1, 0, 1, ...] bitmask
  
  // Metadata
  agentCount: number;
  maxAgents: number;
  gridSize: number;
  tick: number;
  seed: number;
}

export interface WorldConfig {
  maxAgents: number;
  initialPopulation: number;
  gridSize: number;
  seed: number;
  baseMetabolism: number;
  baseMutationRate: number;
}

export interface SimulationParameters {
  baseMetabolism: number;
  mutationRate: number;
  energyPerCell: number;
  movementCost: number;
  reproductionCost: number;
}
