import streamlit as st
from components.styles import inject_styles

_STACK = [
    ("🐍", "Python 3.11+", "Core language for all game logic and AI"),
    ("♟",  "python-chess", "Chess rules, move validation, SVG board rendering"),
    ("🤖", "Minimax + α-β", "Custom AI engine with piece-square table evaluation"),
    ("🌐", "Streamlit",     "Interactive web UI — no JavaScript required"),
    ("🎨", "Custom CSS",    "Dark chess theme injected via st.markdown"),
]

_AI = [
    ("🟢 Easy",   "Random",       "Picks a uniformly random legal move. Great for beginners."),
    ("🟡 Medium",  "Depth 2",      "Minimax at depth 2 with material + positional evaluation."),
    ("🔴 Hard",    "Depth 3 + α-β","Alpha-beta pruned Minimax with MVV-LVA move ordering."),
]

_FEATURES = [
    ("🎮", "Play vs AI",       "Full legal move validation with drag-friendly selectboxes"),
    ("♟",  "Legal Highlights", "Select a piece to see all valid destination squares on the board"),
    ("↩",  "Undo Move",        "Take back both your move and the AI's response"),
    ("📚", "6 Openings",       "Ruy Lopez, Italian, Sicilian, QG, French, Caro-Kann"),
    ("▶",  "Step Practice",    "Walk through opening moves one by one with board updates"),
    ("📋", "Move History",     "Full algebraic notation log for every game"),
    ("♛",  "Captured Pieces",  "Live display of captured pieces and material advantage"),
    ("⚡", "Instant AI",       "AI response computed inline — no server round-trips"),
]


def render():
    inject_styles()
    st.title("ℹ️ About Chess Engine")
    st.markdown(
        "<p style='color:#94a3b8;margin-top:-8px'>A full-stack chess application "
        "built entirely in Python and hosted on Streamlit.</p>",
        unsafe_allow_html=True,
    )

    # ── Features ──────────────────────────────────────────────────────────────
    st.markdown("### ✦ Features")
    rows = [_FEATURES[i:i+2] for i in range(0, len(_FEATURES), 2)]
    for row in rows:
        cols = st.columns(2, gap="medium")
        for col, (icon, title, desc) in zip(cols, row):
            with col:
                st.markdown(
                    f"<div style='background:#1e293b;border:1px solid #334155;"
                    f"border-radius:10px;padding:14px 16px;margin-bottom:10px'>"
                    f"<span style='font-size:22px'>{icon}</span>"
                    f"<span style='font-weight:600;color:#e2e8f0;margin-left:10px'>{title}</span>"
                    f"<p style='font-size:13px;color:#94a3b8;margin:6px 0 0'>{desc}</p>"
                    f"</div>",
                    unsafe_allow_html=True,
                )

    # ── AI Engine ─────────────────────────────────────────────────────────────
    st.markdown("### ✦ AI Engine")
    st.markdown(
        """
The AI uses the **Minimax algorithm with Alpha-Beta pruning** — a classical game-tree search
that looks ahead N moves and picks the best one.

**Board evaluation** combines two signals:
- **Material** — each piece type has a centipawn value (Pawn=100, Knight=320, Bishop=330, Rook=500, Queen=900)
- **Piece-Square Tables** — 64-entry lookup tables that reward pieces on strong squares
  (e.g. knights in the centre, passed pawns advanced, bishops on long diagonals)

**Alpha-Beta pruning** skips branches that can't affect the final decision, roughly halving
the effective branching factor and making depth 3 run in under 2 seconds in pure Python.

**MVV-LVA move ordering** (Most Valuable Victim – Least Valuable Attacker) examines captures
first, which maximises pruning effectiveness.
        """
    )

    for label, depth, desc in _AI:
        st.markdown(
            f"<div style='background:#1e293b;border:1px solid #334155;"
            f"border-radius:8px;padding:12px 16px;margin-bottom:8px;display:flex;gap:16px'>"
            f"<div style='min-width:80px'><b style='font-size:15px'>{label}</b>"
            f"<div style='font-size:11px;color:#475569;font-family:monospace'>{depth}</div></div>"
            f"<div style='font-size:13px;color:#94a3b8'>{desc}</div>"
            f"</div>",
            unsafe_allow_html=True,
        )

    # ── Tech Stack ────────────────────────────────────────────────────────────
    st.markdown("### ✦ Tech Stack")
    cols = st.columns(len(_STACK), gap="small")
    for col, (icon, name, desc) in zip(cols, _STACK):
        with col:
            st.markdown(
                f"<div style='background:#1e293b;border:1px solid #334155;"
                f"border-radius:10px;padding:14px 12px;text-align:center'>"
                f"<div style='font-size:28px'>{icon}</div>"
                f"<div style='font-weight:600;font-size:13px;color:#e2e8f0;margin:6px 0 4px'>{name}</div>"
                f"<div style='font-size:11px;color:#64748b'>{desc}</div>"
                f"</div>",
                unsafe_allow_html=True,
            )

    # ── Footer ────────────────────────────────────────────────────────────────
    st.markdown("---")
    st.markdown(
        "<div style='text-align:center;color:#475569;font-size:13px'>"
        "Built with Python · MIT License · "
        "<a href='https://github.com' style='color:#f59e0b'>View on GitHub</a>"
        "</div>",
        unsafe_allow_html=True,
    )


render()
