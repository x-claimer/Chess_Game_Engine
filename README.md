# ♞ Chess Engine — Play & Learn

A modern, full-stack chess web application built with **React + Vite**. Play against an AI opponent powered by the **Minimax algorithm with Alpha-Beta pruning**, or browse and practice six classical chess openings with an interactive step-by-step board.

> Designed as a polished portfolio project — clean code, dark UI, fully responsive.

---

## Live Preview

```
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Table of Contents

1. [Quick Start](#1-quick-start)
2. [Project Structure](#2-project-structure)
3. [Component Breakdown](#3-component-breakdown)
4. [AI Engine Deep-Dive](#4-ai-engine-deep-dive)
5. [Openings Library](#5-openings-library)
6. [Routing & Pages](#6-routing--pages)
7. [Styling System](#7-styling-system)
8. [Tech Stack](#8-tech-stack)
9. [Feature Reference](#9-feature-reference)
10. [Extending the Project](#10-extending-the-project)

---

## 1. Quick Start

**Prerequisites:** Node.js 18+ and npm 9+

```bash
# Clone the repository
git clone https://github.com/your-username/chess-game-engine.git
cd chess-game-engine

# Install all dependencies
npm install

# Start the development server
npm run dev
```

The app runs at `http://localhost:5173`. No backend required — everything runs in the browser.

**Build for production:**

```bash
npm run build      # outputs to /dist
npm run preview    # serve the production build locally
```

---

## 2. Project Structure

```
Chess_Game_Engine/
├── index.html                  # HTML shell — mounts React into #root
├── vite.config.js              # Vite bundler config
├── tailwind.config.js          # Tailwind theme (colors, fonts)
├── postcss.config.js           # PostCSS pipeline (Tailwind + Autoprefixer)
├── package.json                # Dependencies and npm scripts
├── public/
│   └── chess-icon.svg          # Favicon / PWA icon
└── src/
    ├── main.jsx                # React entry point — mounts App with Router
    ├── App.jsx                 # Route definitions
    ├── index.css               # Tailwind directives + global styles + component classes
    │
    ├── engine/
    │   ├── ai.js               # Minimax + Alpha-Beta — the brain of the AI
    │   ├── evaluation.js       # Board scoring: material + piece-square tables
    │   └── openings.js         # Static data: 6 openings with metadata
    │
    ├── components/
    │   ├── Navbar.jsx          # Top navigation bar with active route highlight
    │   ├── ChessBoard.jsx      # Interactive board, move handling, AI trigger
    │   ├── GameControls.jsx    # Difficulty selector, color picker, undo/restart
    │   ├── MoveHistory.jsx     # Algebraic notation log with auto-scroll
    │   ├── CapturedPieces.jsx  # Shows captured pieces with material advantage
    │   └── OpeningCard.jsx     # Card for each opening with expand/practice
    │
    └── pages/
        ├── Play.jsx            # "Play vs AI" page — composes all game components
        ├── Openings.jsx        # Opening library with practice modal
        └── About.jsx           # Tech stack, AI explanation, feature list
```

---

## 3. Component Breakdown

### `Navbar.jsx`
The sticky top navigation bar. Uses React Router's `<NavLink>` which automatically applies an `isActive` class when the current route matches. The active link gets an amber color and a small dot indicator underneath. The "AI Ready" badge on the right is a static green pulse for visual polish.

### `ChessBoard.jsx`
The most complex component — it orchestrates the entire game loop.

**State it manages:**

| State | Purpose |
|---|---|
| `chess` | A `chess.js` Chess instance — single source of truth for board state |
| `fen` | Current FEN string, passed to `<Chessboard>` for rendering |
| `selectedSquare` | Which square the player clicked (for legal move highlighting) |
| `legalMoveSquares` | Map of `{ square → CSS style }` for the dot overlays |
| `lastMove` | `{ from, to }` used to highlight the previous move in amber |
| `isAIThinking` | Shows the "AI thinking…" overlay and disables player input |

**Game loop flow:**
1. Player clicks or drags a piece → `onSquareClick` / `onPieceDrop`
2. `tryMove()` calls `chess.move()` — chess.js validates legality
3. On success: `syncState()` emits the new `history`, `capturedPieces`, and `status` to the parent `Play.jsx`
4. A `useEffect` watching `fen` detects it's now the AI's turn and calls `getAIMove()` after a small delay
5. AI response is applied to the same `chess` instance, then `syncState()` fires again

**Key design decision:** The `chess` instance is created once with `useState(() => new Chess())` and mutated in place (not replaced). This avoids re-creating the object on every render while still triggering re-renders via `setFen(chess.fen())`.

**Undo mechanism:** The component attaches `window.__chessUndo` — a function the parent (`Play.jsx`) can call via `GameControls`. It calls `chess.undo()` twice (once for the AI move, once for the player's) to keep parity.

### `GameControls.jsx`
A pure UI component — it receives callbacks as props and renders:
- A 3-button difficulty selector (Easy / Medium / Hard) with per-option color coding
- A 2-button player color picker that triggers both a board flip and a game restart
- Undo / New Game action buttons
- A dynamic game status badge that changes color based on game state

### `MoveHistory.jsx`
Receives the `moves` string array from `chess.history()`. Pairs moves into `[white, black]` tuples to display in standard two-column notation. A `useEffect` auto-scrolls to the bottom ref on every new move. The most recent pair receives a CSS `move-new` class that plays a brief amber flash animation.

### `CapturedPieces.jsx`
Derives captured pieces from the move history verbose objects. Counts occurrences of each piece type and renders Unicode chess symbols. Computes material advantage (sum of piece values) and shows a `+N` badge for the leading side.

### `OpeningCard.jsx`
A self-contained card with two states: collapsed (shows name, move sequence, short description) and expanded (adds main idea, pros/cons grid). The "Practice Opening" button calls the `onPractice` prop which lifts state up to the `Openings` page to open the practice modal.

---

## 4. AI Engine Deep-Dive

### `evaluation.js` — Scoring a Position

The evaluation function assigns a numeric score to any board position from **White's perspective** (positive = White is winning, negative = Black is winning).

**Material values (centipawns):**

| Piece | Value |
|---|---|
| Pawn | 100 |
| Knight | 320 |
| Bishop | 330 |
| Rook | 500 |
| Queen | 900 |
| King | 20,000 |

**Piece-Square Tables (PST):** Each piece type has a 64-entry table of bonuses/penalties based on which square it occupies. For example:
- Pawns get bonuses for advancing toward promotion and penalties for staying on rank 2
- Knights are penalized heavily on rim squares (hence "a knight on the rim is dim")
- Kings get large penalties for being in the center during the middlegame

For White, the table is read from rank 1 upward. For Black, the index is mirrored vertically.

**Terminal states:**
- Checkmate: return `±99999` (large enough to always be chosen/avoided)
- Draw / Stalemate: return `0`

### `ai.js` — Finding the Best Move

```
getAIMove(fen, difficulty)
  ├── 'easy'   → getRandomMove()       — picks uniformly at random
  ├── 'medium' → getBestMove(chess, 2) — Minimax depth 2
  └── 'hard'   → getBestMove(chess, 4) — Minimax depth 4 with α-β pruning
```

**Minimax algorithm:**

```
minimax(position, depth, alpha, beta, isMaximizing):
  if depth == 0 or game over:
    return evaluateBoard(position)

  if isMaximizing (White):
    bestScore = -∞
    for each legal move:
      make move
      score = minimax(position, depth-1, alpha, beta, false)
      undo move
      bestScore = max(bestScore, score)
      alpha = max(alpha, score)
      if beta <= alpha: BREAK  ← prune this branch
    return bestScore

  else (Black, minimizing):
    bestScore = +∞
    for each legal move:
      make move
      score = minimax(position, depth-1, alpha, beta, true)
      undo move
      bestScore = min(bestScore, score)
      beta = min(beta, score)
      if beta <= alpha: BREAK  ← prune this branch
    return bestScore
```

**Alpha-Beta pruning** eliminates subtrees that cannot possibly affect the final decision. In practice it reduces the branching factor from ~30 to ~10, allowing depth 4 to run in under a second in the browser.

**Move shuffling:** Before the search, moves are shuffled randomly. This ensures the AI plays varied games even when multiple moves have identical scores.

---

## 5. Openings Library

### `openings.js`

An array of six opening objects. Each opening has:

| Field | Type | Description |
|---|---|---|
| `id` | string | URL-safe identifier |
| `name` | string | Display name |
| `eco` | string | ECO classification code |
| `moves` | string[] | UCI format moves (`e2e4`, `e7e5`, …) |
| `movesAlgebraic` | string[] | Human-readable algebraic notation |
| `description` | string | Historical context and overview |
| `mainIdea` | string | Strategic concept of the opening |
| `level` | beginner / intermediate / advanced | Difficulty rating |
| `pros` / `cons` | string[] | Strengths and weaknesses |
| `color` | string | Tailwind gradient classes for the card header |

**The six openings covered:**
1. **Ruy Lopez** (C60-C99) — Classical pressure on e5 via Bb5
2. **Italian Game** (C50-C59) — Targets f7 with Bc4, beginner-friendly
3. **Sicilian Defense** (B20-B99) — Asymmetric fight for d4, highly dynamic
4. **Queen's Gambit** (D06-D69) — Central pressure with c4, positional
5. **French Defense** (C00-C19) — Solid pawn chain, queenside counterplay
6. **Caro-Kann Defense** (B10-B19) — Sound c6+d5 structure, endgame-friendly

### Practice Modal (`Openings.jsx`)

The practice feature uses a separate `chess.js` instance inside the `Openings` page. Moves are applied one at a time via `chess.move({ from, to })` using the UCI coordinates from `opening.moves`. The board renders the current FEN after each step. Moves already played are highlighted in amber, the next move is highlighted in white, and future moves are dimmed.

---

## 6. Routing & Pages

The app uses React Router v6 with `<BrowserRouter>`. Three routes are registered in `App.jsx`:

| Route | Page | Description |
|---|---|---|
| `/` or `/play` | `Play.jsx` | Main game interface |
| `/openings` | `Openings.jsx` | Opening library and practice |
| `/about` | `About.jsx` | Tech stack and AI explanation |

### `Play.jsx`
The game page is the state hub for the playing experience. It holds:
- `difficulty` — passed down to `ChessBoard` to select the AI search depth
- `playerColor` — controls board orientation and which side the AI plays
- `gameKey` — incrementing integer; changing it forces `ChessBoard` to remount and reset
- `gameData` — aggregated object `{ history, capturedWhite, capturedBlack, status }` received from `ChessBoard` via `onMoveMade` callback

### `Openings.jsx`
Manages the filter state (`all` / `beginner` / `intermediate` / `advanced`) and the practice modal state. When a user clicks "Practice Opening" on a card, the page renders a full-screen modal overlay with a read-only board and step navigation. The modal's chess instance is separate from the game instance.

### `About.jsx`
A static informational page explaining the AI algorithm, tech stack, and feature list. Includes CTA links back to Play and Openings.

---

## 7. Styling System

The app uses **Tailwind CSS** with a custom color palette defined in `tailwind.config.js`:

| Token | Hex | Usage |
|---|---|---|
| `chess-dark` | `#0f172a` | Page background |
| `chess-panel` | `#1e293b` | Cards, sidebar panels |
| `chess-border` | `#334155` | Borders, dividers |
| `chess-accent` | `#f59e0b` | Amber — highlights, active states, CTA |
| `chess-light` | `#94a3b8` | Secondary text |
| `chess-muted` | `#475569` | Placeholder text, labels |

**Component utility classes** (defined in `index.css` under `@layer components`):
- `.btn-primary` — amber fill button
- `.btn-secondary` — outlined panel button
- `.panel` — card with dark background and border
- `.badge` — small pill label

**Custom board colors:** The chessboard dark/light squares are overridden via `customDarkSquareStyle` and `customLightSquareStyle` props to use a blue palette (`#1e3a5f` / `#4a90d9`) that contrasts well against the dark UI.

---

## 8. Tech Stack

| Package | Version | Role |
|---|---|---|
| `react` | 18.x | UI framework |
| `react-dom` | 18.x | DOM rendering |
| `react-router-dom` | 6.x | Client-side routing |
| `chess.js` | 1.x | Chess rules engine — move validation, FEN, history |
| `react-chessboard` | 4.x | Board UI — drag & drop, custom square styles |
| `vite` | 5.x | Build tool and dev server |
| `tailwindcss` | 3.x | Utility-first CSS |
| `@vitejs/plugin-react` | 4.x | Vite plugin for JSX fast refresh |

---

## 9. Feature Reference

| Feature | Where | How it works |
|---|---|---|
| Legal move highlighting | `ChessBoard.jsx` | `chess.moves({ square })` returns target squares; styled with radial-gradient dots |
| Last move highlight | `ChessBoard.jsx` | `lastMove` state applies amber background to `from`/`to` squares |
| Check highlight | `ChessBoard.jsx` | Scans board for king of `chess.turn()`, applies red glow |
| AI thinking overlay | `ChessBoard.jsx` | `isAIThinking` state renders semi-transparent overlay with pulse dot |
| Undo (2 half-moves) | `ChessBoard.jsx` + `GameControls.jsx` | `window.__chessUndo` bridge; calls `chess.undo()` twice |
| Game restart | `Play.jsx` | Increments `gameKey` → `ChessBoard` remounts fresh |
| Difficulty change | `Play.jsx` | Updates `difficulty` state + triggers restart |
| Board flip | `Play.jsx` | `playerColor` changes `boardOrientation` prop on `<Chessboard>` |
| Captured pieces | `CapturedPieces.jsx` | Derived from `chess.history({ verbose: true })` on each move |
| Material advantage | `CapturedPieces.jsx` | Sums piece values; shows `+N` for winning side |
| Move auto-scroll | `MoveHistory.jsx` | `useEffect` on `moves` scrolls `bottomRef` into view |
| Opening filter | `Openings.jsx` | Filters `OPENINGS` array by `.level` field |
| Practice steps | `Openings.jsx` | Applies UCI moves one at a time to a separate `Chess` instance |
| Stalemate / draw | `ChessBoard.jsx` | `chess.isDraw()`, `chess.isStalemate()`, `chess.isInsufficientMaterial()` |

---

## 10. Extending the Project

**Add a new opening:**
Append an entry to `src/engine/openings.js` following the existing schema. The card grid and practice modal will automatically pick it up — no other changes needed.

**Increase AI strength:**
In `src/engine/ai.js`, change `getBestMove(chess, 4)` to a higher depth for Hard mode. Note: depth 5+ may cause noticeable lag in the browser. Consider offloading to a Web Worker at that point.

**Move AI to a Web Worker:**
Move `getAIMove` into a `src/engine/worker.js` file and communicate via `postMessage` / `onmessage`. This frees the main thread during deep searches and eliminates any UI freezing.

**Add an opening book:**
Import a polyglot opening book JSON and look up the first N moves before falling back to Minimax. This dramatically improves AI play in the opening phase.

**Add a game clock:**
Add a `useInterval` hook in `Play.jsx` that counts down each player's time. Trigger game over when a clock hits zero.

**Persist game across page reloads:**
Use `localStorage` to save the FEN after each move. On page load, offer to resume the last game.

**Add sound effects:**
Use the Web Audio API or a small library like `howler.js` to play move, capture, and check sounds.

---

## License

MIT — free to use, fork, and ship.
