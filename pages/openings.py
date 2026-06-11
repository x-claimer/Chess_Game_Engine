import chess
import chess.svg
import streamlit as st
from components.styles import inject_styles
from engine.openings import OPENINGS

_LEVEL_COLORS = {
    "beginner":     ("#052e16", "#86efac", "#22c55e"),
    "intermediate": ("#2d1b00", "#fde68a", "#f59e0b"),
    "advanced":     ("#450a0a", "#fca5a5", "#ef4444"),
}


def _practice_board_svg(board: chess.Board, step: int, opening: dict) -> str:
    # Highlight the move just played
    last_move = None
    if step > 0 and board.move_stack:
        last_move = board.peek()
    return chess.svg.board(board, size=320, lastmove=last_move)


def render():
    inject_styles()
    st.title("📚 Chess Openings")
    st.markdown(
        "<p style='color:#94a3b8;margin-top:-8px'>Study the theory, understand the ideas, "
        "then step through each opening move-by-move.</p>",
        unsafe_allow_html=True,
    )

    # ── Level filter ──────────────────────────────────────────────────────────
    levels = ["All", "Beginner", "Intermediate", "Advanced"]
    chosen = st.radio("Filter by level", levels, horizontal=True,
                      label_visibility="collapsed")
    filtered = OPENINGS if chosen == "All" else [
        o for o in OPENINGS if o["level"] == chosen.lower()
    ]

    # ── Practice state ────────────────────────────────────────────────────────
    if "practice" not in st.session_state:
        st.session_state.practice = None   # None or opening dict
        st.session_state.practice_board = None
        st.session_state.practice_step = 0

    # ── Practice view (overlay) ───────────────────────────────────────────────
    if st.session_state.practice:
        op = st.session_state.practice
        b: chess.Board = st.session_state.practice_board
        step: int = st.session_state.practice_step
        total = len(op["moves"])

        bg, fg, accent = _LEVEL_COLORS.get(op["level"], ("#1e293b", "#e2e8f0", "#f59e0b"))

        st.markdown(
            f"<div style='background:{bg};border:1px solid {accent};"
            f"border-radius:10px;padding:16px 20px;margin-bottom:16px'>"
            f"<h3 style='color:{accent};margin:0 0 4px 0'>{op['name']}</h3>"
            f"<span style='color:{fg};font-size:13px'>{op['eco']}</span>"
            f"</div>",
            unsafe_allow_html=True,
        )

        pc1, pc2 = st.columns([1, 1], gap="large")

        with pc1:
            svg = _practice_board_svg(b, step, op)
            st.markdown(f"<div class='board-wrap'>{svg}</div>", unsafe_allow_html=True)

        with pc2:
            st.markdown(f"**Progress: {step} / {total} moves**")
            prog = step / total if total else 0
            st.progress(prog)

            # Move sequence with highlighting
            move_html = "<div class='opening-moves'>"
            for i, alg in enumerate(op["moves_algebraic"]):
                num_prefix = f"{i//2+1}." if i % 2 == 0 else ""
                if i < step:
                    style = f"background:#0f172a;border-color:{accent};color:{accent}"
                elif i == step:
                    style = "background:#1e3a5f;border-color:#93c5fd;color:#e2e8f0"
                else:
                    style = "color:#475569;border-color:#1e293b"
                move_html += f"<span style='{style}'>{num_prefix} {alg}</span> "
            move_html += "</div>"
            st.markdown(move_html, unsafe_allow_html=True)

            if step < total:
                st.info(f"**Next:** {op['moves_algebraic'][step]}")
            else:
                st.success(f"Opening complete! ✓  \n{op['main_idea']}")

            st.markdown("<br>", unsafe_allow_html=True)
            nav1, nav2, nav3 = st.columns([1, 1, 1])
            with nav1:
                if st.button("← Back", use_container_width=True, disabled=(step == 0)):
                    b.pop()
                    st.session_state.practice_step -= 1
                    st.rerun()
            with nav2:
                if st.button("Next →", type="primary", use_container_width=True,
                             disabled=(step >= total)):
                    raw = op["moves"][step]
                    from_sq = chess.parse_square(raw[:2])
                    to_sq = chess.parse_square(raw[2:4])
                    promo = chess.PIECE_SYMBOLS.index(raw[4]) if len(raw) == 5 else None
                    mv = chess.Move(from_sq, to_sq, promotion=promo)
                    b.push(mv)
                    st.session_state.practice_step += 1
                    st.rerun()
            with nav3:
                if st.button("✕ Close", use_container_width=True):
                    st.session_state.practice = None
                    st.session_state.practice_board = None
                    st.session_state.practice_step = 0
                    st.rerun()

        st.markdown("---")
        return  # Don't render grid while in practice mode

    # ── Opening cards grid ────────────────────────────────────────────────────
    col_a, col_b = st.columns(2, gap="medium")
    for idx, op in enumerate(filtered):
        col = col_a if idx % 2 == 0 else col_b
        bg, fg, accent = _LEVEL_COLORS.get(op["level"], ("#1e293b", "#e2e8f0", "#f59e0b"))

        with col:
            with st.container():
                st.markdown(
                    f"<div class='opening-card'>"
                    f"<div style='display:flex;justify-content:space-between;align-items:flex-start'>"
                    f"<div>"
                    f"<span style='background:{bg};color:{fg};border:1px solid {accent};"
                    f"border-radius:20px;padding:2px 10px;font-size:11px;font-weight:600;"
                    f"text-transform:uppercase;letter-spacing:0.05em'>{op['level']}</span>"
                    f"<span style='margin-left:8px;font-size:11px;color:#475569;font-family:monospace'>{op['eco']}</span>"
                    f"</div>"
                    f"<span style='font-size:26px;color:{accent}'>♟</span>"
                    f"</div>"
                    f"<h3 style='margin:8px 0 6px;font-size:18px;color:#e2e8f0'>{op['name']}</h3>"
                    f"<div class='opening-moves'>{''.join(f\"<span>{(''+str(i//2+1)+'.') if i%2==0 else ''} {m}</span>\" for i,m in enumerate(op['moves_algebraic']))}</div>"
                    f"<p style='font-size:13px;color:#94a3b8;margin:10px 0 0'>{op['description']}</p>"
                    f"</div>",
                    unsafe_allow_html=True,
                )

                with st.expander("More details"):
                    st.markdown(f"**Main idea:** {op['main_idea']}")
                    c1, c2 = st.columns(2)
                    with c1:
                        st.markdown("**Pros**")
                        for p in op["pros"]:
                            st.markdown(f"+ {p}")
                    with c2:
                        st.markdown("**Cons**")
                        for c in op["cons"]:
                            st.markdown(f"− {c}")

                if st.button(f"▶ Practice {op['name']}", key=f"prac_{op['id']}",
                             use_container_width=True, type="primary"):
                    st.session_state.practice = op
                    st.session_state.practice_board = chess.Board()
                    st.session_state.practice_step = 0
                    st.rerun()


render()
