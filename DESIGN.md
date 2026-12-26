# Venn Dive — Design System (`Risograph Print Editorial`)

Visual specification for **Venn Dive**, styled after a tactile broadsheet newspaper puzzle section and multi-pass Risograph ink printing.

---

## 1. Anti-Slop Constraints

The UI must **never** include:
- Dark slate, obsidian, or navy backgrounds (`#070b14`, `#0b1120`, `slate-900`, `slate-950`)
- Neon SVG `<feDropShadow>` glows, blur halos, or translucent glassmorphism (`backdrop-blur`)
- `Inter` / generic system-ui font stacks or soft gray rounded SaaS buttons
- Idle helper-text clutter (`"Enter one answer for the intersection · Press Enter"`)

---

## 2. Color Palette

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--paper` | `#F5F0E6` | Primary archival newsprint background canvas (+ `0.04` paper grain overlay) |
| `--paper-stock` | `#FFFDF8` | Bright crisp uncoated paper for inputs, scorecards, and printed clippings |
| `--ink` | `#141413` | Deep charcoal-black for typography, 2px strokes, masthead rules, and hard offset shadows |
| `--ink-muted` | `#57534E` | Secondary editorial graphite for timestamps, secondary metadata, and dividers |
| `--ink-cobalt` | `#2563EB` | Circle 1 Risograph ink (`28%` fill, `2px solid #141413` stroke, `multiply` blend) |
| `--ink-vermilion` | `#E11D48` | Circle 2 Risograph ink (`28%` fill, `2px solid #141413` stroke, `multiply` blend) & primary Share stamp |
| `--ink-marigold` | `#D97706` | Circle 3 Risograph ink (`30%` fill, `2px solid #141413` stroke, `multiply` blend) & Hivemind ink |
| `--ink-crimson` | `#B91C1C` | Round 5 Vault `"EXCEPT: [constraint]"` cross-hatched dashed ring & fail marks |
| `--ink-emerald` | `#15803D` | Botanical ink-stamp check (`✓`) for locked constraints |

---

## 3. Typography

- **Display / Masthead / Circle Constraints / Scorecard Headline**: `Fraunces` (optical size `9..144`, weights `600`, `700`, `800`, tight tracking `-0.025em`)
- **UI Body & Input**: `Space Grotesk` (weights `400`, `500`, `600`, `700`)
- **Scores, Rarity, Stamp Tags & Countdowns**: `IBM Plex Mono` (`font-variant-numeric: tabular-nums`)

---

## 4. Tactile Surfaces & Print Mechanics

- **Hard Ink Shadows**: `3px 3px 0 #141413` on tactile inputs, buttons, and clippings (`4px 4px 0 #141413` on the Game Summary scorecard; `5px 5px 0 #141413` on Stats modal).
- **Physical Button Press**: Solid ink buttons physically depress (`translate(2px, 2px)`) on `:active` while shrinking their offset shadow to `1px 1px 0 #141413`.
- **Risograph Ink Blending**: Overlapping SVG circles use `mix-blend-mode: multiply` over `#F5F0E6` so Cobalt + Vermilion + Marigold overlap into authentic print overprint hues without isolated stacking contexts.
- **Line & Rule Hierarchy**: `2px solid #141413` outer ink boundaries with `1px solid rgba(20, 20, 19, 0.2)` interior scorecard rules; flat ink-line header controls without dark icon boxes.
