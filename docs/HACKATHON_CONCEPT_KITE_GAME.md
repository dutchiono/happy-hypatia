# Hackathon Concept Blueprint: Uniswap v4 Hook-Powered Game 🪁⚡

**Target Event**: 75-Team BNKR Hackathon (Sept 13–17)

---

## 💡 Executive Concept

While the majority of teams at the hackathon will build generic AI agents, this project builds a **playable on-chain game driven by Uniswap v4 Hooks**.

In this architecture, **token liquidity pools act as the game's physical environment (weather / physics ticker)**. 

### Core Theme: Kite Fighting Engine
- **Player Object (NFT)**: Dynamic ERC-721 representing a Kite with stats (`Attack`, `Defense`, `Mobility`, `Wind Stability`, `String Length`, `Glass Coating`).
- **World Physics (v4 Hook)**: Every buy, sell, swap, or LP deposit on the Uniswap v4 pool changes the in-game wind, weather, and combat conditions!

---

## 📐 Mechanics & Hook Integration

| Uniswap v4 Event | Hook Trigger | In-Game Mechanics Impact |
| :--- | :--- | :--- |
| **Token Buy / Upward Price** | `afterSwap` | Blue skies, Fair Winds, Speed & Mobility Boost to active kites |
| **Token Sell / Price Down** | `afterSwap` | Gusts, Turbulence, Heavy Wind Drag, Defensive Stat Test |
| **Liquidity Addition (Add LP)** | `afterAddLiquidity` | String Upgrade (Glass Coating / String Length Extension) |
| **Swap Volume Surge** | `beforeSwap` | Storm Event / Speed Multipliers |

---

## 🛠 Proposed Architecture & Stack

1. **`MarketWeatherHook.sol`**:
   - Inherits `BaseHook`.
   - Listens to `afterSwap` and `afterAddLiquidity`.
   - Computes global weather state (`windVector`, `turbulenceIndex`, `stormLevel`).

2. **`KiteNFT.sol`**:
   - Dynamic ERC-721 token storing base stats.
   - Computes effective battle stats by combining base attributes + current v4 hook weather state.

3. **Frontend Game Engine (`/src`)**:
   - Interactive HTML5 Canvas / WebGL kite flight & clash visualizer.
   - Real-time event listener reflecting live pool swaps in the sky visuals.
