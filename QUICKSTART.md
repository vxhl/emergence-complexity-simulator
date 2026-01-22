# Quick Start Guide

## 🚀 Get Started in 30 Seconds

```bash
npm install
npm run dev
```

Open http://localhost:3000 and watch emergence happen!

## 🎮 First Steps

1. **Watch the simulation** - 1000 agents start moving around
2. **Wait 100-200 ticks** - Clusters will start forming
3. **Toggle Heatmap** - See density concentrations
4. **Adjust Speed** - Speed up to 10x to see long-term dynamics
5. **Tweak Parameters** - Change metabolism and mutation to see different behaviors

## 🔍 What to Look For

### Clustering (appears after ~100 ticks)
- Agents with high cooperation form visible groups
- Clusters are brighter in heatmap mode
- More stable than isolated agents

### Population Cycles (appears after ~500 ticks)
- Population oscillates up and down
- Like predator-prey dynamics
- Eventually stabilizes around 800-1500 agents

### Trait Specialization (appears after ~1000 ticks)
- Diversity metric increases then plateaus
- Different "species" emerge with different traits
- Spatial segregation visible

## 🎛️ Controls Explained

| Control | What It Does |
|---------|-------------|
| **Play/Pause** | Stop/start the simulation |
| **Speed** | 0.25x to 10x simulation speed |
| **Reset** | Create a brand new world |
| **Heatmap** | Switch between agent view and density map |
| **Base Metabolism** | Higher = agents need more energy (harder survival) |
| **Mutation Rate** | Higher = more trait variation in offspring |

## 📊 Metrics Explained

| Metric | Meaning |
|--------|---------|
| **Population** | Number of living agents |
| **Tick** | Simulation step count |
| **Avg Energy** | Mean energy across all agents (healthy: 80-120) |
| **Diversity** | Trait variance (evolution indicator, target: 0.05-0.15) |
| **FPS** | Rendering performance |

## 🧪 Try These Experiments

### Experiment 1: Cooperation vs Competition
1. Start simulation
2. Watch initial population
3. Notice: Cooperative agents (clustered) survive better

### Experiment 2: Evolution Speed
1. Set Mutation Rate to 0.0
2. Watch for 1000 ticks - no diversity
3. Reset
4. Set Mutation Rate to 0.3
5. Watch diversity metric increase

### Experiment 3: Resource Scarcity
1. Set Base Metabolism to 0.05 (abundant resources)
2. Watch population explode
3. Reset
4. Set Base Metabolism to 0.3 (scarce resources)
5. Watch population struggle

### Experiment 4: Long-term Stability
1. Set Speed to 10x
2. Let run for 10,000+ ticks
3. Observe stable equilibrium

## 🐛 Troubleshooting

**Low FPS (<20)?**
- Your browser might be throttling
- Try closing other tabs
- Reduce agent count (edit `src/core/WorldFactory.ts`)

**Population dies out?**
- Lower Base Metabolism (0.05)
- This gives agents more energy to survive

**Population explodes?**
- Raise Base Metabolism (0.2)
- This increases energy costs

**No patterns emerging?**
- Wait longer (500+ ticks)
- Speed up to 10x
- Toggle heatmap to see clusters

## 🎯 Success Indicators

You'll know it's working when:
- ✅ FPS is 30+ with 1000 agents
- ✅ Clusters form after 100-200 ticks
- ✅ Population stabilizes (not extinction or explosion)
- ✅ Diversity metric > 0 (evolution happening)
- ✅ Heatmap shows concentrated areas

## 🔬 Advanced: Browser Console

Press F12 and try these commands:

```javascript
// Pause simulation
game.gameLoop.pause();

// Resume simulation
game.gameLoop.resume();

// Speed up 5x
game.gameLoop.setSpeed(5);

// Check population
game.world.agentCount

// Check current tick
game.world.tick

// See first agent's data
{
  x: game.world.positions[0],
  y: game.world.positions[1],
  energy: game.world.energy[0],
  traits: game.world.traits[0]
}

// Get spatial grid statistics
game.spatialGrid.getStats()

// Adjust parameters live
game.simulationEngine.updateParameters({
  baseMetabolism: 0.15,
  mutationRate: 0.2
});
```

## 📚 Learn More

- **README.md** - Full documentation
- **TESTING.md** - Testing guide and scenarios
- **TEST_RESULTS.md** - Technical verification

## 🎨 Visual Guide

### Agent Colors (Normal View)
- **Blue** - Low energy (0-50)
- **Cyan** - Medium-low energy (50-100)
- **Green** - Medium energy (100-150)
- **Yellow** - High energy (150-250)
- **Red** - Very high energy (250+)

### Heatmap Colors
- **Transparent** - No agents
- **Blue** - Low density
- **Purple** - Medium density
- **Red** - High density (clusters!)

## 🚀 Next Steps

Once you're comfortable:
1. Read the full README.md
2. Check out TESTING.md for advanced scenarios
3. Explore the source code in `src/`
4. Try modifying parameters in `WorldFactory.ts`
5. Experiment with new rules in `SimulationEngine.ts`

**Have fun watching complexity emerge from simplicity! 🌱→🌳**
