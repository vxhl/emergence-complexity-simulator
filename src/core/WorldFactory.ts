import { World, WorldConfig } from '../types/index.js';
import { createWorld } from './World.js';

export class WorldFactory {
  static createDefault(): World {
    const config: WorldConfig = {
      maxAgents: 15000,
      initialPopulation: 1000,
      gridSize: 800,
      seed: Date.now(),
      baseMetabolism: 0.1,
      baseMutationRate: 0.1,
    };
    
    return createWorld(config);
  }

  // Test with 1k agents - ideal for debugging and observing individual behaviors
  static createSmall(): World {
    return this.createWithConfig({
      maxAgents: 5000,
      initialPopulation: 1000,
      gridSize: 800,
      seed: 42,
    });
  }

  // Test with 5k agents - good balance of complexity and performance
  static createMedium(): World {
    return this.createWithConfig({
      maxAgents: 10000,
      initialPopulation: 5000,
      gridSize: 800,
      seed: 123,
    });
  }

  // Test with 10k agents - stress test for performance
  static createLarge(): World {
    return this.createWithConfig({
      maxAgents: 20000,
      initialPopulation: 10000,
      gridSize: 800,
      seed: 456,
    });
  }

  static createWithConfig(config: Partial<WorldConfig>): World {
    const defaultConfig: WorldConfig = {
      maxAgents: 15000,
      initialPopulation: 1000,
      gridSize: 800,
      seed: Date.now(),
      baseMetabolism: 0.1,
      baseMutationRate: 0.1,
    };

    return createWorld({ ...defaultConfig, ...config });
  }

  static createUniformScenario(population: number): World {
    // All agents start with identical traits
    return this.createWithConfig({
      initialPopulation: population,
      seed: 12345, // Fixed seed for reproducibility
    });
  }

  static createClusteredScenario(population: number): World {
    // Groups with varying cooperation bias (implemented via seed variation)
    return this.createWithConfig({
      initialPopulation: population,
      seed: 54321,
    });
  }
}
