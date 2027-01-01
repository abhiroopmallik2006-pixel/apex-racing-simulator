# Apex Racing Simulator

Browser-native 3D track-racing prototype built with Three.js and Rapier.

## Run locally
Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Controls
- W / Arrow Up: throttle
- S / Arrow Down: brake
- A/D or Left/Right: steer
- Space: handbrake
- C: switch chase/cockpit camera
- R: reset car

## Current prototype
- Three.js real-time 3D rendering and track scene
- Rapier rigid-body chassis
- Early custom longitudinal and lateral vehicle force model
- Keyboard driving, HUD and follow cameras

## Physics status
This is an early playable foundation, not yet a validated hardcore simulator. The current tyre forces are simplified; four independent raycast suspension assemblies, combined-slip tyre behaviour, load sensitivity, manual clutch/gearbox, ABS, traction control, temperature and wear remain future work.

Multiplayer is intentionally deferred until the single-player vehicle dynamics and race-state model are stable.
