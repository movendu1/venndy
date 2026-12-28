---
name: venn-puzzle-editor
description: Editorial rubric for writing crisp, Krillion-inspired, verifiable real-world daily puzzles for Venn Dive. Always load this skill before creating, editing, or expanding `src/data/dailyPuzzles.ts`.
---

# Venn Dive Puzzle Editor Rubric (Krillion Real-World Standard)

Every 5-round daily puzzle must deliver crisp, unmistakable real-world intersections—like Krillion or NYT Connections at their sharpest—where a player gets an intuition in 3 seconds during read-in and races the 25-second clock to find a deeper cut.

## The 5 Editorial Rules

1. **Massive Front Door, Deep Back Door**
   - Every intersection MUST have **50–500+ real-world valid answers**.
   - Any alert player should spot a safe, undeniable answer within 3 seconds, while hunting for a `<5%` deep cut feels genuinely thrilling.
   - Reject narrow trivia bottlenecks (e.g., *"Weapon in Clue"* only has 6 items).

2. **Concrete Real-World Categories (No Vague Phrases or Forced Jokes)**
   - BAN subjective or situational phrase prompts (*"Things you say at a wedding"*, *"Normal at a 6 AM airport"*) and dry filler pairs (*"Found indoors" + "Costs under $50"*).
   - Use crisp, verifiable, objective real-world intersections:
     - 2-Circle: *"Has an electric version"* + *"Has a non-electric version"*
     - 2-Circle: *"Wild animal"* + *"Lives in major cities"*
     - 2-Circle: *"Country with bears in the wild"* + *"Not in North America"*
     - 3-Circle: *"Movie"* + *"Set outside the US"* + *"Set on Earth"*
     - 3-Circle: *"Food"* + *"Smaller than a grape"* + *"Eaten whole"*
     - 3-Circle + EXCEPT (Vault): *"Country with a coastline"* + *"In the Northern Hemisphere"* + *"Starts with a consonant"* — EXCEPT *"An island nation"*

3. **Variety Across Every 5-Round Daily Run (5 Distinct Domains)**
   - Never repeat the same domain or base circle twice in the same day. Every daily puzzle progresses through 5 distinct domains:
     - **Round 1 (2 circles — Everyday Objects / Tech):** Crisp tangible crossover (*"Has an electric version" + "Has a non-electric version"*).
     - **Round 2 (2 circles — Geography / Nature):** Real places, habitats, landmarks, or natural phenomena (*"Wild animal" + "Lives in major cities"*).
     - **Round 3 (3 circles — Movies / Music / Games):** Recognizable film, music, TV, or game intersections (*"Movie" + "Set outside the US" + "Set on Earth"*).
     - **Round 4 (3 circles — Food / Animals / Human Body):** Vivid tactile criteria (*"Food" + "Smaller than a grape" + "Eaten whole"*).
     - **Round 5 (3 circles + EXCEPT — The Vault):** A wide real-world intersection where `EXCEPT` blocks the `#1` reflex answer everyone reaches for first.

4. **Design the "Too Clever" Hivemind Trap on Purpose**
   - Identify the `#1` obvious answer 40–60% of players instinctively reach for under time pressure and flag that exact answer as `isHivemind: true` (high `rarity`, e.g. `68–86`).
   - Seed an intriguing spread of middle-pack picks (`10–55%`) plus 4+ rare `<5%` deep cuts behind it.

5. **Strict Quality & Label Hygiene**
   - Keep circle labels short, punchy, and unambiguous (2–5 words so SVG text renders cleanly inside circles in 1–3 lines without colliding with strokes).
   - Seed **12–18 pre-seeded Tier 1 answers** per round (covering obvious picks, 1 Hivemind trap, and 4+ `<5%` rare picks) plus **2–3 targeted near-misses** that satisfy a subset of circles (or violate `EXCEPT`) for snappy retry-on-invalid feedback.
