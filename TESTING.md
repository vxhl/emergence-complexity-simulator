# Testing Guide

This document describes how to test the emergence simulator at different scales and verify emergent behaviors.

## Test Configurations

### Small Scale (1,000 agents)
**Purpose**: Debug individual behaviors, clear visualization
**Expected Performance**: 60 FPS
**Emergent Patterns**: Should see clustering within 100-200 ticks

```javascript
// In browser console:
game.gameLoop.stop();
const newWorld = game.world.constructor.createSmall();
// Restart with new world
```

### Medium Scale (5,000 agents)
**Purpose**: Balance between detail and complexity
**Expected Performance**: 45-60 FPS
**Emergent Patterns**: Population cycles, trait specialization

### Large Scale (10,000 agents)
**Purpose**: Stress test, rich emergent dynamics
**Expected Performance**: 30-45 FPS
**Emergent Patterns**: Complex societies, spatial segregation

## Performance Benchmarks

Run these tests on different hardware to verify optimization:

### Test 1: Frame Rate Stability
1. Start with 1,000 agents
2. Let simulation run for 1000 ticks
3. Record FPS (should be 55-60)
4. Increase to 5,000 agents
5. Record FPS (should be 40-60)
6. Increase to 10,000 agents
7. Record FPS (should be 30-45)

### Test 2: Population Stability
1. Start simulation with default parameters
2. Monitor population over 5000 ticks
3. Expected: Population should stabilize between 800-1500 agents
4. Should see boom-bust cycles before stabilizing

### Test 3: Emergence Verification
Look for these patterns:

#### Clustering (cooperative behavior)
- Agents with high cooperation bias should form visible clusters
- Clusters should be more stable than isolated agents
- Test: Toggle heatmap to see density concentrations

#### Trait Divergence
- Diversity metric should increase over time initially
- Then stabilize as niches form
- Test: Watch diversity metric reach 0.05-0.15 range

#### Energy Distribution
- Average energy should stabilize around 80-120
- Should not see runaway growth (>300) or collapse (<20) for extended periods
- Test: Monitor Avg Energy metric

## Parameter Tuning Tests

### Base Metabolism
- **Low (0.05)**: Population explodes, may hit max capacity
- **Medium (0.1)**: Balanced, stable population cycles
- **High (0.3)**: Population struggles, risk of extinction

### Mutation Rate
- **Low (0.0)**: No evolution, initial traits dominate
- **Medium (0.1)**: Healthy diversity, adaptation
- **High (0.5)**: Too chaotic, traits don't stabilize

## Debugging Checklist

If something seems wrong:

1. **Low FPS (<20)**:
   - Reduce agent count
   - Check browser console for errors
   - Try disabling heatmap

2. **Population Dies Out**:
   - Increase base metabolism
   - Decrease movement cost
   - Increase energy per cell

3. **Population Explodes**:
   - Decrease energy per cell
   - Increase base metabolism
   - Increase reproduction threshold

4. **No Emergent Patterns**:
   - Increase cooperation bias variance
   - Adjust mutation rate
   - Check that spatial grid is working (toggle heatmap)

## Console Commands

Access the game object in browser console:

```javascript
// Pause/resume
game.gameLoop.togglePause();

// Change speed
game.gameLoop.setSpeed(5.0); // 5x speed

// Get current metrics
game.world.agentCount
game.world.tick

// Check spatial grid stats
game.spatialGrid.getStats()

// Adjust parameters on the fly
game.simulationEngine.updateParameters({
  baseMetabolism: 0.15,
  mutationRate: 0.2
});

// Get individual agent data
const agent0 = {
  x: game.world.positions[0],
  y: game.world.positions[1],
  energy: game.world.energy[0],
  alive: game.world.alive[0],
  traits: game.world.traits[0]
};
console.log(agent0);
```

## Expected Emergent Behaviors

### Phase 1: Initial Chaos (Ticks 0-100)
- Random distribution
- Population slight decline as weak agents die
- High movement, low clustering

### Phase 2: Early Clustering (Ticks 100-500)
- Cooperative agents start grouping
- Diversity increases as mutations spread
- Population starts stabilizing

### Phase 3: Stable Dynamics (Ticks 500-2000)
- Clear clusters visible
- Population oscillates in cycles
- Trait specialization evident
- Spatial niches form

### Phase 4: Equilibrium (Ticks 2000+)
- Population stable around carrying capacity
- Diversity plateaus
- Persistent spatial structures
- Occasional population shocks

## Success Criteria

The MVP is successful if:

✅ 10,000 agents run at 30+ FPS
✅ Emergent patterns visible (clustering, cycles)
✅ Parameters change behavior as expected
✅ No crashes after 10,000+ ticks
✅ Diversity metric > 0 (evolution occurring)
✅ Population stable (not extinction or explosion)

## Known Limitations

- Canvas rendering is the bottleneck at 10k+ agents
- Spatial grid rebuild takes ~0.2ms at 10k agents
- Browser tab must be visible for full performance
- Memory usage grows slightly over time (dead agent slots)

## Next Steps

After testing confirms MVP success:

1. Profile with browser DevTools Performance tab
2. Identify bottlenecks (likely rendering)
3. Consider WebGPU compute shaders for 100k+ agents
4. Add more sophisticated metrics (lineage tracking)
5. Create challenge scenarios
