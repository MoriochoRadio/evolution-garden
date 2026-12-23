# Garden of Evolution (진화의 정원)

🇰🇷 [한국어](README.md) · 🇬🇧 English

**An artificial life ecosystem simulator where neural networks nobody ever trained learn to hunt on their own.** Every creature is born with a small neural network (brain) of 137 weights, and from nothing but mutation and natural selection, food tracking and speciation (herbivore → predator) emerge. Pure vanilla JavaScript + Canvas 2D, in **a single HTML file**.

**[▶ Run it right in your browser](https://moriochoradio.github.io/evolution-garden/)** — no install, no build

## What You Can Watch

- **Early on**: most creatures with random brains wander around and starve, while the few that happen to have "turn toward food" brains survive and reproduce. You can follow it in the share of herbivores heading for food they can see, which climbs from the 25% of random movement to past 50%.
- **Midgame**: diet is a continuous 0–1 gene. **When the diet distribution chart splits in two, that's speciation** — a predator lineage has branched off from the herbivore population. A scavenger lineage that eats carcasses builds the evolutionary bridge from herbivory to carnivory.
- **Long term**: once herbivores and carnivores live side by side, one grows as the other shrinks. This is not the lagged predator-prey cycle from textbooks. They share a fixed number of places (260 by default), so they move in opposite directions almost at the same moment.
- **Duel with the first generation**: five creatures from the first generation and five from today get the same food in the same spots, and you see who eats more.
- **Observe**: click a creature to see what it senses, how it moves, which brain connections are firing, and what it inherited. When it dies you can carry on with its offspring.
- **Experiment**: scatter food, strike lightning, or run famine, abundance and mutation experiments. Each one is marked on the graph under the garden.
- **Pick up where you left off**: the garden saves itself in the browser and resumes at the same generation. You can also save and open it as a JSON file.

## Why It's Built This Way — Tech Choice Q&A

**Q. Why vanilla JS in a single HTML file?**
The attraction of this project is the simulation itself, not the UI. Stripping out frameworks, build tools, and external libraries down to one file (`index.html`, about 2,200 lines) means anyone can run it offline with a single double-click. Zero dependencies was both a demo-accessibility feature and a constraint: rendering (Canvas 2D), the neural network, and spatial partitioning are all written from scratch.

**Q. Why does the neural network have only 137 weights?**
The architecture is a fully connected network of 12 inputs (direction/distance/size/diet of the nearest food and neighbor, own state, etc.) → 9 hidden → 2 outputs (turn, thrust), which with biases is `9×(12+1) + 2×(9+1) = 137` weights. Hundreds of creatures have to run a forward pass every tick, so it must be small to stay real-time — and above all, the point was to show that "even a brain this small learns to hunt with no training, from selection pressure alone", so it was deliberately kept minimal.

**Q. Why is there no learning (backpropagation)?**
A creature lives its whole life with the brain it was born with. Creatures that move well reproduce, and their children's brain weights just get Gaussian mutations. The moment you design a reward function, you get "the behavior I defined" — so this is an experiment in what emerges from pure natural selection alone.

**Q. Why isn't speciation hardcoded?**
If herbivore/carnivore were implemented as discrete species, speciation would be a 'feature', not 'emergence'. Instead, diet is a continuous 0–1 spectrum, and carcasses (meat) create an intermediate food niche that keeps the omnivore stage viable. As a result, you can watch on the chart the moment the distribution splits on its own.

**Q. How was performance handled?**
Neighbor search is the bottleneck, so a spatial hash grid queries only nearby cells (avoiding O(n²) all-pairs comparison). Creatures are stamped from pre-drawn sprites, one per direction, and each frame has a time budget, so slow devices drop simulation speed before the picture stutters.

## Structure

```
index.html
 ├─ Part 1. Simulation core  — no DOM dependency (genes, neural network, ecosystem logic)
 └─ Part 2. UI               — Canvas rendering, camera, history graph, evolution / observe / experiment panels, autosave
tests/core.test.js           — core tests
```

The core and the UI are separated for the sake of 'Verification' below.

## Running

Just open `index.html` in a browser. (Or use the demo link above.)

## Verification

Because the simulation core is decoupled from the DOM, it can run headless in Node.js for long stretches.

```bash
node --test tests/core.test.js
```

The tests check that a seeded world is identical to the one before the redesign, that old save files still open, that broken files are rejected, and that later generations really are better at finding food.

Five seeded runs of 60,000 ticks each: no extinction in any of them, 84–172 generations, average movement speed 1.3–3.2x the start, and herbivores and carnivores split and lived side by side in four of the five.

## Related Project

**[Mindlings](https://github.com/MoriochoRadio/mindlings)** (Godot 4), by the same author, pushes the "neural networks + natural selection" theme explored here in a different direction — **NEAT-style topology evolution + within-lifetime learning** instead of a fixed-topology 137-weight brain, and a god-view sandbox where you care for a handful of creatures up close instead of a swarm of hundreds.

## License

MIT
