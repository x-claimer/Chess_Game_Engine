# ♞ Chess Engine — Play & Learn

A full-stack chess web application built entirely in **Python** and hosted on **Streamlit**.
Play against an AI opponent powered by the **Minimax algorithm with Alpha-Beta pruning**,
or study six classical chess openings with an interactive step-by-step practice board.

> ⚠️ This is a **Python project**. Do NOT run `npm install`. See setup below.

---

## Table of Contents

1. [Tech Stack](#1-tech-stack)
2. [How to Run](#2-how-to-run)
3. [Project Structure](#3-project-structure)
4. [Component Explanations](#4-component-explanations)
   - [app.py](#apppy--entry-point)
   - [engine/evaluation.py](#engineevaluationpy--board-scorer)
   - [engine/ai.py](#engineaipy--ai-search-engine)
   - [engine/openings.py](#engineopeningspy--opening-data)
   - [components/board_utils.py](#componentsboard_utilspy--board-utilities)
   - [components/styles.py](#componentsstylespy--css-styling)
   - [pages/play.py](#pagesdplaypy--play-vs-ai-page)
   - [pages/openings.py](#pagesopeningspy--openings-page)
   - [pages/about.py](#pagesaboutpy--about-page)
5. [AI Engine Deep-Dive](#5-ai-engine-deep-dive)
6. [Openings Library](#6-openings-library)
7. [How Streamlit State Works](#7-how-streamlit-state-works)
8. [Styling & Theme](#8-styling--theme)
9. [Feature Reference](#9-feature-reference)
10. [Extending the Project](#10-extending-the-project)

---

## 1. Tech Stack

| Tool | Purpose |
|---|---|
| **Python 3.11+** | Core language for all logic and UI |
| **python-chess** | Chess rules, move validation, FEN, SVG board rendering |
| **Streamlit** | Web UI framework — builds the interactive app with pure Python |
| **Custom CSS** | Dark theme injected via `st.markdown(unsafe_allow_html=True)` |

No JavaScript. No Node.js. No npm. No build step.

---

## 2. How to Run

### Prerequisites
- Python 3.11 or later — download from [python.org](https://python.org)
- pip (comes bundled with Python)

### Steps

```bash
# Step 1 — Clone the repository
git clone https://github.com/your-username/chess-game-engine.git
cd chess-game-engine

# Step 2 — (Recommended) Create a virtual environment
python -m venv .venv

# Activate it:
.venv\Scripts\activate        # Windows PowerShell
# source .venv/bin/activate   # macOS / Linux

# Step 3 — Install the two Python dependencies
pip install -r requirements.txt

# Step 4 — Start the app
streamlit run app.py
```

The app opens at **http://localhost:8501** in your browser.

### requirements.txt contains

```
streamlit>=1.36.0
chess>=1.10.0
```

That's it — two packages, no build tools.

---

## 3. Project Structure

```
Chess_Game_Engine/
│
├── app.py                     ← Entry point. Run this with Streamlit.
├── requirements.txt           ← Python dependencies
│
├── .streamlit/
│   └── config.toml            ← Dark colour theme configuration
│
├── engine/                    ← Pure Python chess logic (no UI)
│   ├── __init__.py
│   ├── evaluation.py          ← Scores a board position (material + piece-square tables)
│   ├── ai.py                  ← Minimax + Alpha-Beta AI search
│   └── openings.py            ← Static data for 6 chess openings
│
├── components/                ← Shared UI helpers used by all pages
│   ├── __init__.py
│   ├── board_utils.py         ← Renders SVG board, piece labels, captured pieces
│   └── styles.py              ← Custom dark-theme CSS
│
└── pages/                     ← One file = one page in the Streamlit app
    ├── play.py                ← "Play vs AI" — the main game page
    ├── openings.py            ← Opening library + practice board
    └── about.py               ← Features, AI explanation, tech stack info
```

---

## 4. Component Explanations

---

### `app.py` — Entry Point

**What it does:**
This is the file you run (`streamlit run app.py`). It does three things:

1. Calls `st.set_page_config()` once to set the browser tab title, icon, and layout for the entire app
2. Registers the three pages using `st.navigation()` with display names and sidebar icons
3. Renders the sidebar logo/branding that appears on every page

```python
play     = st.Page("pages/play.py",     title="Play",     icon="▶️",  default=True)
openings = st.Page("pages/openings.py", title="Openings", icon="📚")
about    = st.Page("pages/about.py",    title="About",    icon="ℹ️")

pg = st.navigation([play, openings, about])
pg.run()
```

**Why it matters:** `st.set_page_config()` can only be called once per app session.
Putting it in `app.py` ensures it runs before any page, no matter which page the user
lands on.

---

### `engine/evaluation.py` — Board Scorer

**What it does:**
Assigns a single integer score to any chess position. The score is from **White's perspective**:
positive numbers mean White is winning; negative numbers mean Black is winning; 0 is equal.

**How it scores:**

| Component | What it measures |
|---|---|
| **Material** | Each piece is worth a fixed number of points (centipawns) |
| **Positional** | Bonus/penalty based on which square the piece stands on |

**Piece values:**

| Piece | Value |
|---|---|
| Pawn | 100 |
| Knight | 320 |
| Bishop | 330 |
| Rook | 500 |
| Queen | 900 |
| King | 20,000 |

**Piece-Square Tables (PST):**
Each piece type has a hand-crafted 64-entry table of bonuses. For example:
- A pawn in the centre (e4/d4) scores more than a pawn on the side files
- A knight in the middle of the board scores more than a knight on the rim
- A king in the centre during the middlegame is penalised (unsafe)

**Special cases:**
- Checkmate → `±99999` (always chosen or avoided above all else)
- Stalemate / draw → `0`

**Key function:**
```python
evaluate_board(board: chess.Board) -> int
```

---

### `engine/ai.py` — AI Search Engine

**What it does:**
Finds the best move for the current position by searching ahead and evaluating all possible
future positions. Returns a `chess.Move` object.

**Three difficulty levels:**

| Level | Strategy | How deep it looks |
|---|---|---|
| Easy | Random legal move | 0 (no lookahead) |
| Medium | Minimax | 2 half-moves ahead |
| Hard | Minimax + Alpha-Beta pruning + move ordering | 3 half-moves ahead |

**Key function:**
```python
get_ai_move(fen: str, difficulty: str) -> chess.Move
```

Takes a FEN string (not a live board) so the search always works on an isolated copy —
the player's board in session state is never touched by the AI.

**Internal helpers:**

| Function | What it does |
|---|---|
| `_order_moves(board)` | Sorts moves — captures examined before quiet moves |
| `_minimax(board, depth, α, β, maximizing)` | The recursive search tree |
| `_best_move(board, depth)` | Tries every top-level move, returns the one with best score |

**Alpha-Beta pruning:**
When the algorithm finds that a branch can't possibly improve the best score found so far,
it stops searching that branch entirely. This can cut the search tree roughly in half,
making depth 3 run in under 2 seconds in pure Python.

**MVV-LVA move ordering (Most Valuable Victim — Least Valuable Attacker):**
Captures are scored by `victim_value − attacker_value`. A pawn taking a queen scores 800
and is examined first. A queen taking a pawn scores −800 and is examined last among
captures. This ordering means the best moves are tried first, so Alpha-Beta prunes more.

---

### `engine/openings.py` — Opening Data

**What it does:**
A plain Python list of six opening dictionaries. No functions, just data.
Every other part of the app reads from this list.

**Each opening has:**

| Key | Example | Used for |
|---|---|---|
| `name` | `"Ruy Lopez"` | Card title |
| `eco` | `"C60–C99"` | Display badge |
| `moves` | `["e2e4","e7e5","g1f3"]` | Practice board (UCI format) |
| `moves_algebraic` | `["e4","e5","Nf3"]` | Move chip display |
| `description` | `"One of the oldest..."` | Card body text |
| `main_idea` | `"Bb5 attacks Nc6..."` | Expanded detail |
| `level` | `"intermediate"` | Filter tabs |
| `pros` | `["Solid structure",...]` | Expanded pros list |
| `cons` | `["Requires deep theory",...]` | Expanded cons list |
| `color` | `"#f59e0b"` | Card accent colour |

**The six openings:**
1. Ruy Lopez (Intermediate)
2. Italian Game (Beginner)
3. Sicilian Defense (Advanced)
4. Queen's Gambit (Intermediate)
5. French Defense (Intermediate)
6. Caro-Kann Defense (Intermediate)

---

### `components/board_utils.py` — Board Utilities

**What it does:**
Everything related to rendering and reading the chess board. Four functions:

---

#### `render_board_svg(board, selected_sq, last_move, flip, size) → str`

Wraps python-chess's `chess.svg.board()` to produce a styled SVG string.

What it adds on top of the raw SVG:
- **Green dots on legal squares** — if `selected_sq` is set (user has picked a piece),
  all squares that piece can legally move to are highlighted with dots
- **Last move highlight** — the from/to squares of the previous move are tinted
- **Red king highlight** — if the current player is in check, the king's square turns red
- **Board flip** — when the player chooses to play as Black, the board renders with Black
  at the bottom

---

#### `piece_label(board, sq) → str`

Converts a square number into a human-readable string for the dropdown.

```
sq 12  →  "♙ Pawn (E2)"
sq 62  →  "♞ Knight (G8)"
```

---

#### `get_captured_pieces(board) → (list, list)`

Returns `(white_captures, black_captures)` as lists of Unicode symbols (e.g. `['♟', '♝']`).

How it works: replays every move in `board.move_stack` on a temporary fresh board
to find what piece was on each captured square at the time of the capture.
Handles en passant correctly by checking `tmp.is_en_passant(move)` before reading the
target square (because in en passant the captured pawn is not on the target square).

---

#### `material_advantage(white_caps, black_caps) → int`

Returns `white_total − black_total`. Positive = White is ahead on material.
Used to show the `+N` advantage number next to the player labels.

---

### `components/styles.py` — CSS Styling

**What it does:**
Defines one function `inject_styles()` that calls:

```python
st.markdown(CSS_STRING, unsafe_allow_html=True)
```

This injects custom CSS into the page on every render. Streamlit's built-in theming
(set in `config.toml`) handles the base colours; this CSS layer handles the finer details:

| What it styles | Effect |
|---|---|
| `.board-wrap svg` | Adds a deep drop shadow under the board |
| `.status-banner` | The coloured bar showing game state |
| `status-playing` | Blue — normal turn |
| `status-check` | Red — king in check |
| `status-over-win` | Green — checkmate |
| `status-draw` | Grey — stalemate / draw |
| `status-ai` | Amber — AI thinking |
| `.move-history` | Monospace font, scrollable, max 260px tall |
| `.opening-card` | Dark card with amber border glow on hover |
| `.opening-moves span` | Amber pill chips for move tokens |
| Sidebar | Overrides background colour to match the dark theme |

---

### `pages/play.py` — Play vs AI Page

**What it does:**
The main game page. It owns all game state and orchestrates the full game loop.

**Layout:**

```
Title + Status Banner
─────────────────────────────────────────────
│  Board Column (3/5)    │  Controls (2/5)  │
│                        │                  │
│  [Opponent label]      │  Difficulty      │
│  [Chess board SVG]     │  Play as         │
│  [Player label]        │  New Game / Undo │
│  [From] [To] [Move]    │  Move History    │
│                        │  Captured Pieces │
─────────────────────────────────────────────
```

**Game loop:**

1. **AI's turn detected** → `get_ai_move()` is called inside `st.spinner()`
   → move applied to board → `st.rerun()` refreshes the page
2. **Player's turn** → "Select piece" dropdown shows all movable pieces
   → selecting a piece rerenders the board with legal move dots highlighted
   → "Move to" dropdown shows legal destinations for the chosen piece
   → clicking "▶ Move" applies the move and triggers the AI

**State functions:**

| Function | What it does |
|---|---|
| `_init()` | Populates `st.session_state` defaults on first load |
| `_new_game()` | Resets board, last move, and move history |
| `_undo()` | Calls `board.pop()` twice (player's move + AI's response) |
| `_game_status()` | Returns a `(type, message)` tuple for the status banner |
| `_render_history()` | Builds the paired move history HTML string |

---

### `pages/openings.py` — Openings Page

**What it does:**
Shows the six chess openings as cards, and lets users practice each one move-by-move.

**Two modes:**

| Mode | Triggered by | Shows |
|---|---|---|
| Grid view | Default | All opening cards with filter tabs |
| Practice view | Clicking "▶ Practice" | Board + step controls |

**Card grid:**
- Filtered by level (All / Beginner / Intermediate / Advanced) via a radio button
- Each card shows the name, ECO code, move chips, and description
- Expandable section for pros, cons, and main idea
- "▶ Practice" button launches practice mode for that opening

**Practice mode:**
```
User clicks "▶ Practice" on a card
  → st.session_state.practice       = the opening dict
  → st.session_state.practice_board = chess.Board()   ← fresh game
  → st.session_state.practice_step  = 0

"Next →" clicked:
  raw_move = opening["moves"][step]    # e.g. "e2e4"
  chess.Move(parse("e2"), parse("e4")) → practice_board.push(move)
  practice_step += 1

"← Back" clicked:
  practice_board.pop()
  practice_step -= 1
```

The board SVG re-renders after each step showing the new position with the last move highlighted.
Already-played moves are shown in amber chips; the next move is highlighted in white;
future moves are greyed out.

---

### `pages/about.py` — About Page

**What it does:**
A static informational page. No session state, no game logic.

Displays:
- Feature overview (icon cards grid)
- AI algorithm explanation (Easy / Medium / Hard descriptions)
- Tech stack tiles
- GitHub link

---

## 5. AI Engine Deep-Dive

The AI uses the **Minimax algorithm** — a game tree search that simulates future moves for
both sides and picks the move that leads to the best outcome.

### How Minimax works (plain English)

Imagine you're playing chess and you think 3 moves ahead:

1. You consider all your legal moves
2. For each of your moves, you consider all the opponent's responses
3. For each of those, you consider all your counter-responses
4. You evaluate the resulting positions with `evaluate_board()`
5. You assume the opponent will always pick their best move (minimise your score)
6. You pick the move that leads to the best position, assuming perfect opponent play

### Alpha-Beta pruning

Without pruning, Minimax checks every possible move combination. At depth 3 with ~30 legal
moves per position, that's 30³ = 27,000 positions. Alpha-Beta skips branches that are
provably worse than what's already been found:

```
If we've already found a move scoring 200,
and we're evaluating a branch where the opponent can force score ≤ 150,
we stop evaluating that branch immediately.
```

In practice this cuts the tree roughly in half, making depth 3 fast enough for a web app.

### The search pseudocode

```
minimax(board, depth, α, β, my_turn):

  if depth == 0 or game over:
    return evaluate_board(board)

  if my_turn:
    best = -∞
    for each legal move (captures first):
      make the move
      score = minimax(board, depth-1, α, β, False)
      undo the move
      best = max(best, score)
      α = max(α, score)
      if β ≤ α: stop early  ← pruning
    return best

  else:  ← opponent's turn
    best = +∞
    for each legal move (captures first):
      make the move
      score = minimax(board, depth-1, α, β, True)
      undo the move
      best = min(best, score)
      β = min(β, score)
      if β ≤ α: stop early  ← pruning
    return best
```

---

## 6. Openings Library

### What a chess opening is

An "opening" is the sequence of moves played at the start of a game. Studying openings
helps you understand the strategic goals of the early game and avoid early mistakes.

### The six openings covered

| Opening | ECO | Level | First moves | Key idea |
|---|---|---|---|---|
| **Ruy Lopez** | C60–C99 | Intermediate | 1.e4 e5 2.Nf3 Nc6 3.Bb5 | Pressure e5 defender |
| **Italian Game** | C50–C59 | Beginner | 1.e4 e5 2.Nf3 Nc6 3.Bc4 | Target f7, fast castle |
| **Sicilian Defense** | B20–B99 | Advanced | 1.e4 c5 | Asymmetric fight for d4 |
| **Queen's Gambit** | D06–D69 | Intermediate | 1.d4 d5 2.c4 | Central pawn pressure |
| **French Defense** | C00–C19 | Intermediate | 1.e4 e6 2.d4 d5 | Solid pawn chain |
| **Caro-Kann Defense** | B10–B19 | Intermediate | 1.e4 c6 | Solid ...d5 structure |

### How the practice board works

The practice board uses a **separate `chess.Board` instance** stored in session state —
completely independent from the game board. When you click "Next →", it reads the next
UCI move string from the opening data (e.g. `"g1f3"`), converts it to a `chess.Move`
object, and calls `practice_board.push(move)`. The board SVG re-renders showing the new
position. "← Back" calls `practice_board.pop()` to undo the last step.

---

## 7. How Streamlit State Works

### The rerun model

Every time a user interacts with anything (clicks a button, changes a dropdown, types
in a text box), Streamlit **re-runs the entire Python script from top to bottom**. This is
different from traditional web apps where event handlers update specific parts of the page.

### Why `st.session_state` is essential

Because the script re-runs completely, all local variables are reset. `st.session_state`
is a special dictionary that persists between reruns. The chess board, move history,
difficulty, and player colour all live here:

```python
# Without session_state: board resets to start position on every click
board = chess.Board()  # ← this runs fresh every rerun

# With session_state: board survives across reruns
if "board" not in st.session_state:
    st.session_state.board = chess.Board()  # ← only runs once
board = st.session_state.board  # ← retrieves the live game
```

### All session state keys

| Key | Type | Page | Description |
|---|---|---|---|
| `board` | `chess.Board` | play.py | The current game position |
| `last_move` | `chess.Move` or `None` | play.py | Highlighted on the SVG board |
| `difficulty` | `str` | play.py | `'easy'` / `'medium'` / `'hard'` |
| `player_color` | `chess.WHITE` or `chess.BLACK` | play.py | Which side the human plays |
| `move_history` | `list[str]` | play.py | Algebraic notation log |
| `_selected_from_sq` | `int` or `None` | play.py | Square with legal-move dots shown |
| `practice` | `dict` or `None` | openings.py | Opening being practised, or None |
| `practice_board` | `chess.Board` | openings.py | Isolated board for the practice UI |
| `practice_step` | `int` | openings.py | Current step in the opening sequence |

### How board highlighting works without JavaScript

When the user changes the "Select piece" dropdown, Streamlit reruns the script.
`render_board_svg()` is called with the newly selected square as `selected_sq`.
python-chess computes all legal destinations for that square and the SVG is regenerated
with those squares marked. The page updates — all in Python, zero JavaScript.

---

## 8. Styling & Theme

### Base theme — `.streamlit/config.toml`

```toml
[theme]
base                  = "dark"
primaryColor          = "#f59e0b"   # amber — buttons, highlights
backgroundColor       = "#0f172a"   # deep navy — page background
secondaryBackgroundColor = "#1e293b" # dark slate — sidebar, cards, inputs
textColor             = "#e2e8f0"   # near-white — main text
```

### Custom CSS — `components/styles.py`

Injected on every page via `st.markdown(CSS, unsafe_allow_html=True)`.

Notable overrides:

```css
/* Board drop shadow */
.board-wrap svg {
    box-shadow: 0 20px 48px rgba(0,0,0,0.7);
    border-radius: 6px;
}

/* Status banner variants */
.status-check    { background: #450a0a; color: #fca5a5; border: 1px solid #ef4444; }
.status-over-win { background: #052e16; color: #86efac; border: 1px solid #22c55e; }

/* Move history scrollable panel */
.move-history {
    font-family: 'Courier New', monospace;
    max-height: 260px;
    overflow-y: auto;
}
```

---

## 9. Feature Reference

| Feature | How it works |
|---|---|
| **Legal move dots** | `chess.SquareSet` of destinations → `chess.svg.board(squares=...)` |
| **Last move highlight** | `lastmove=` param in `chess.svg.board()` |
| **Check highlight** | `check=board.king(board.turn)` → king square turns red in SVG |
| **AI thinking spinner** | `with st.spinner("thinking…"):` wraps `get_ai_move()` call |
| **Undo move** | `board.pop()` called twice — once for AI move, once for player move |
| **New game** | `st.session_state.board = chess.Board()` resets the position |
| **Difficulty change** | Updates `st.session_state.difficulty`, restarts the game |
| **Play as Black** | `orientation=chess.BLACK` in `chess.svg.board()` flips the board |
| **Captured pieces** | Replays `board.move_stack` on a temp board to find captures |
| **Material advantage** | Sum of captured piece values, shown as `+N` next to player label |
| **Move history** | `board.san(move)` appended to `st.session_state.move_history` |
| **Auto-promote to Queen** | Detects pawn reaching rank 8/1, sets `promotion=chess.QUEEN` |
| **En passant** | Handled automatically by `board.legal_moves` — no extra code |
| **Stalemate / draw** | `board.is_stalemate()`, `board.is_insufficient_material()`, etc. |
| **Opening level filter** | Radio button filters `OPENINGS` list by `o["level"]` field |
| **Practice step forward** | Parses UCI string → `chess.Move` → `practice_board.push()` |
| **Practice step back** | `practice_board.pop()` decrements the position |

---

## 10. Extending the Project

### Add a new opening
Append a dict to `engine/openings.py` following the existing schema.
The card grid, filter tabs, and practice board will pick it up automatically.

### Increase AI strength
Change the search depth in `engine/ai.py`:

```python
# Hard mode — currently depth 3
return _best_move(board, 3)

# Change to 4 for stronger play (slower — ~5–10 s in pure Python)
return _best_move(board, 4)
```

For depth 4+, offload the search to a background thread to keep the UI responsive:

```python
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor() as ex:
    ai_move = ex.submit(get_ai_move, board.fen(), difficulty).result(timeout=15)
```

### Deploy to Streamlit Community Cloud (free)
1. Push this repo to GitHub (public)
2. Go to [share.streamlit.io](https://share.streamlit.io)
3. Click **New app** → select your repo → set main file to `app.py`
4. Click **Deploy** — Streamlit reads `requirements.txt` automatically

---

## License

MIT — free to use, fork, and ship.
