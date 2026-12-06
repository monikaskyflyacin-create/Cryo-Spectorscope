# Cryo Spectroscope – The Frozen Experiment

![Cryo Spectroscope Emblem](assets/images/cryo-emblem.svg)

A 2D sci-fi logic puzzle game built with **HTML5 Canvas**, **ES Module JavaScript**, **HTML5**, and **CSS3**. Step inside futuristic cryogenic storage vaults, calibrate Frost-Valve spectroscope arrays, disperse spectral light bands, calculate vector reflections across angled crystal bumpers, and energize elemental containment locks while evading brittle moving frost fractures.

---

## Overview

- **Title:** Cryo Spectroscope – The Frozen Experiment
- **Genre:** Logic Puzzle
- **Difficulty:** Medium (4 progressive chambers: Easy → Very Hard)
- **Platform:** Modern Web Browser
- **Core Mechanic:** Frost-Valve Spectroscope (Disperse-Driven Reflection Logic)

---

## Technologies Used

- **HTML5 Canvas 2D:** Procedural cryogenic lab environment, animated frost particles, crystalline structures, glowing spectral laser beams, absorption spectrum monitor, and victory particle effects.
- **JavaScript (ES6 Modules):** Modular architecture (`requestAnimationFrame` loop, ray-segment collision detection, vector reflection physics, oscillating frost fracture interception, `localStorage` save persistence).
- **Web Audio API:** Procedural sci-fi sound synthesizer (wavelength tuning, laser discharge, crystal bounces, lock activation chords, mismatch & fracture alerts).
- **CSS3:** Futuristic glassmorphism UI panels, responsive layout, dark navy/ice-blue/cyan/purple/magenta palette.

---

## Four Playable Levels

| # | Chamber Name | Difficulty | Locks | Key Mechanics |
|---|--------------|------------|-------|---------------|
| **1** | **Calibration Chamber** | Easy | 3 (Fire, Water, Earth) | Tutorial annotations, long reflection preview, static crystal bumpers, 8 attempts |
| **2** | **Crystal Reflection Lab** | Medium | 4 (Fire, Water, Earth, Air) | All 4 wavelengths, multi-bounce crystal corridors, central shield barriers, 10 attempts |
| **3** | **Fracture Protocol** | Hard | 4 (Fire, Earth, Air, Water) | Moving frost fractures, timed shooting windows, static fracture hazards, 7 attempts |
| **4** | **Eternal Spectrum Vault** | Very Hard | 4 (2 Stages: Outer → Inner Core) | Two-stage containment cage, 2–3+ bounce corridors, 3 moving frost fractures, 9 attempts |

---

## Gameplay Mechanics

### 1. Spectroscope & Spectral Dispersion
Rotate the Frost-Valve spectroscope (`0°–360°`) and tune its prism aperture to isolate one of four spectral bands:
- **Red (`650 nm`)** → Energizes **Fire Lock (`Δ`)**
- **Green (`532 nm`)** → Energizes **Earth Lock (`◈`)**
- **Blue (`470 nm`)** → Energizes **Water Lock (`≈`)**
- **Violet (`405 nm`)** → Energizes **Air Lock (`◎`)**

### 2. Vector Reflection & No-Shortcut Design
Light beams obey exact 2D specular reflection ($\mathbf{R} = \mathbf{D} - 2(\mathbf{D} \cdot \mathbf{N})\mathbf{N}$) across angled crystal bumper walls. Cryo-Shield pillars block all direct line-of-sight shots, requiring 1, 2, or 3+ reflections to reach every lock.

### 3. Elemental Locks & Absorption Matching
- Matching wavelength → Activates the lock, triggers a spectral shockwave, updates the HUD, and awards points (plus multi-bounce bonuses).
- Wrong wavelength → Displays an absorption mismatch warning, deducts points, and consumes an emitter attempt without activating the lock.

### 4. Brittle & Moving Frost Fractures
In Levels 3 and 4, oscillating frost fractures patrol key reflection corridors. Firing into a fracture shatters the beam pulse, deducts an attempt, and penalizes your score—time your discharge when the patrol path clears.

### 5. Scoring & Progression
- **Lock Activation:** `+300` pts (+`50` pts per extra reflection beyond 1 bounce)
- **Chamber Clear Bonus:** `+500` base + time bonus + `+120` per unused attempt
- **Persistence:** Unlocks, best scores, best times, and accuracy are saved automatically in `localStorage`.

---

## Controls

### Keyboard
| Key | Action |
|-----|--------|
| `A` / `←` | Rotate spectroscope counter-clockwise |
| `D` / `→` | Rotate spectroscope clockwise |
| `Shift` + `A`/`D` | Fine `0.25×` precision rotation |
| `1` / `2` / `3` / `4` | Select Red / Green / Blue / Violet wavelength |
| `Space` | Activate light beam |
| `R` | Restart current chamber |
| `ESC` | Pause / Resume simulation |

### Mouse & Touch
- **Click & Drag** anywhere on the chamber canvas to aim the spectroscope toward your cursor.
- **Click** wavelength cards, `-1°` / `+1°` fine-tune buttons, `ACTIVATE BEAM`, `Pause`, `Restart`, or `Mute`.

---

## Running the Game in VS Code

Because the project uses native ES Modules (`<script type="module">`), serve the folder over a local HTTP server rather than opening `index.html` directly via `file://`.

1. **Clone the repository and open it in VS Code:**
   ```bash
   git clone https://github.com/monikaskyflyacin-create/Cryo-Spectorscope.git
   cd Cryo-Spectorscope
   code .
   ```

2. **Open the VS Code Integrated Terminal** (`Ctrl + ~` or **Terminal → New Terminal**) and run **one** of the following commands:

   - **Option A — Using Python (built-in, zero installs):**
     ```bash
     python -m http.server 3000
     ```
   - **Option B — Using npm script (`python` or `npx serve`):**
     ```bash
     npm run dev
     ```
     *(or `npm start` to launch `npx serve -l 3000 .`)*

3. **Play in your browser:**
   Open [http://localhost:3000](http://localhost:3000) (or `Ctrl+Click` the URL printed in the VS Code terminal).

4. **Run the automated puzzle & physics test suite:**
   ```bash
   npm test
   ```

---

## Project Structure

```text
Cryo-Spectorscope/
├── index.html                 # 7-screen UI layout (Menu, Level Select, Gameplay, Modals)
├── style.css                  # Futuristic cryogenic theme & responsive styling
├── package.json               # Scripts for local serving and automated verification
├── README.md
├── assets/
│   └── images/
│       └── cryo-emblem.svg    # Procedural SVG laboratory emblem
├── docs/
│   └── PUZZLE_SOLUTIONS.md    # Verified reflection angles & stage solutions
├── src/
│   ├── main.js                # Entry point
│   ├── config.js              # Palette, wavelengths, physics & scoring constants
│   ├── audio.js               # Procedural Web Audio API sci-fi synthesizer
│   ├── game.js                # Game state machine & requestAnimationFrame loop
│   ├── renderer.js            # Cryogenic Canvas 2D renderer & particle system
│   ├── input.js               # Keyboard, mouse, and UI button input controller
│   ├── spectroscope.js        # Rotatable Frost-Valve spectroscope entity
│   ├── dispersion.js          # Wavelength selection & prism dispersion fan
│   ├── lightBeam.js           # Beam preview, laser rendering & wavefront animation
│   ├── collision.js           # Ray-segment, ray-circle & ray-rect intersections
│   ├── reflection.js          # Vector reflection & multi-bounce raytracer
│   ├── elementalLocks.js      # Fire, Water, Earth, Air absorption locks
│   ├── frostFractures.js      # Brittle static & moving frost fracture hazards
│   ├── hud.js                 # Live telemetry HUD & feedback toast controller
│   ├── levelManager.js        # Chamber progression & localStorage save manager
│   └── levels/
│       ├── level1.js          # Chamber 1: Calibration Chamber
│       ├── level2.js          # Chamber 2: Crystal Reflection Lab
│       ├── level3.js          # Chamber 3: Fracture Protocol
│       └── level4.js          # Chamber 4: Eternal Spectrum Vault
└── tests/
    └── verify-levels.mjs      # Programmatic solver, fracture & DOM contract verifier
```

---

## Screens & Visual Highlights

- **Main Menu:** Cryo emblem, spectral band legend (`650nm`–`405nm`), resume/start controls, and quick control primer.
- **Vault Chamber Select:** Interactive cards displaying `UNLOCKED`, `COMPLETED`, `LOCKED` states, best scores, and fastest clear times.
- **Gameplay Chamber:** Real-time `1000×620` Canvas with live absorption spectrum monitor, animated frost particles, dashed alignment preview, pulsing elemental locks, and bottom wavelength control deck.
- **Pause, Level Completed, Game Over & Final Victory Modals:** Detailed accuracy/score/time breakdowns plus multi-wavelength celebratory bursts upon clearing all four vaults.

---

## GitHub Repository

- **Repository URL:** https://github.com/monikaskyflyacin-create/Cryo-Spectorscope.git
