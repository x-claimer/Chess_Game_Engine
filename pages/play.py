import base64

import chess
import streamlit as st
from components.board_utils import (
    render_board_svg, piece_label, get_captured_pieces, material_advantage,
)
from components.styles import inject_styles
from engine.ai import get_ai_move

# ── Session state initialiser ──────────────────────────────────────────────────

def _init():
    defaults = {
        "board":        chess.Board(),
        "last_move":    None,
        "difficulty":   "medium",
        "player_color": chess.WHITE,
        "move_history": [],
    }
    for k, v in defaults.items():
        if k not in st.session_state:
            st.session_state[k] = v


def _new_game():
    st.session_state.board = chess.Board()
    st.session_state.last_move = None
    st.session_state.move_history = []


def _undo():
    board = st.session_state.board
    if len(board.move_stack) >= 2:
        board.pop()
        board.pop()
        st.session_state.last_move = board.peek() if board.move_stack else None
        if len(st.session_state.move_history) >= 2:
            st.session_state.move_history = st.session_state.move_history[:-2]


# ── Status helpers ─────────────────────────────────────────────────────────────

def _game_status(board: chess.Board, is_ai_turn: bool):
    if board.is_checkmate():
        winner = "Black" if board.turn == chess.WHITE else "White"
        return "over-win", f"♛ Checkmate! {winner} wins!"
    if board.is_stalemate():
        return "draw", "½–½ Stalemate"
    if board.is_insufficient_material():
        return "draw", "½–½ Insufficient material"
    if board.is_seventyfive_moves():
        return "draw", "½–½ 75-move rule"
    if board.is_check():
        who = "White" if board.turn == chess.WHITE else "Black"
        return "check", f"⚠ {who} is in check!"
    if is_ai_turn:
        return "ai", "🤖 ChessBot is thinking…"
    who = "White" if board.turn == chess.WHITE else "Black"
    return "playing", f"{'⬜' if board.turn == chess.WHITE else '⬛'} {who}'s turn"


# ── Move history renderer ──────────────────────────────────────────────────────

def _render_history(history):
    if not history:
        return "<div class='move-history' style='color:#475569;text-align:center'>No moves yet</div>"
    rows = []
    for i in range(0, len(history), 2):
        n = i // 2 + 1
        w = history[i]
        b = history[i + 1] if i + 1 < len(history) else ""
        rows.append(
            f"<span class='move-num'>{n}.</span>"
            f"<span class='move-w'>{w}&nbsp;&nbsp;</span>"
            f"<span class='move-b'>{b}</span>"
        )
    inner = "<br>".join(rows)
    return f"<div class='move-history'>{inner}</div>"


# ── Main page ──────────────────────────────────────────────────────────────────

def render():
    inject_styles()
    _init()

    board: chess.Board = st.session_state.board
    player_color: chess.Color = st.session_state.player_color
    is_ai_turn = (board.turn != player_color) and not board.is_game_over()

    # ── AI move (runs before rendering so board is up-to-date on next frame) ──
    if is_ai_turn:
        with st.spinner("🤖 ChessBot is thinking…"):
            ai_move = get_ai_move(board.fen(), st.session_state.difficulty)
        if ai_move:
            san = board.san(ai_move)
            board.push(ai_move)
            st.session_state.last_move = ai_move
            st.session_state.move_history.append(san)
        st.rerun()

    # ── Layout ────────────────────────────────────────────────────────────────
    st.title("♞ Play vs AI")

    status_type, status_msg = _game_status(board, is_ai_turn)
    st.markdown(
        f"<div class='status-banner status-{status_type}'>{status_msg}</div>",
        unsafe_allow_html=True,
    )

    col_board, col_ctrl = st.columns([3, 2], gap="large")

    # ── Board column ──────────────────────────────────────────────────────────
    with col_board:
        white_caps, black_caps = get_captured_pieces(board)
        adv = material_advantage(white_caps, black_caps)

        # Opponent row (top)
        ai_color_name = "Black" if player_color == chess.WHITE else "White"
        ai_symbol = "♚" if player_color == chess.WHITE else "♔"
        ai_caps = white_caps if player_color == chess.BLACK else black_caps
        adv_str = f"  +{abs(adv)}" if (player_color == chess.WHITE and adv < 0) or \
                                       (player_color == chess.BLACK and adv > 0) else ""
        st.markdown(
            f"**{ai_symbol} ChessBot ({ai_color_name})**"
            f"<span style='color:#f59e0b;font-weight:700'>{adv_str}</span>"
            f"<div class='cap-row'>{''.join(ai_caps)}&nbsp;</div>",
            unsafe_allow_html=True,
        )

        # Board SVG — embedded as a base64 data-URI <img> so Streamlit's HTML
        # sanitizer doesn't strip the inline <svg>.
        selected_from_sq = st.session_state.get("_selected_from_sq")
        svg = render_board_svg(
            board,
            selected_sq=selected_from_sq,
            last_move=st.session_state.last_move,
            flip=(player_color == chess.BLACK),
        )
        svg_b64 = base64.b64encode(svg.encode("utf-8")).decode("ascii")
        st.markdown(
            f"<div class='board-wrap'>"
            f"<img src='data:image/svg+xml;base64,{svg_b64}' "
            f"style='width:440px;max-width:100%;display:block;margin:0 auto'/>"
            f"</div>",
            unsafe_allow_html=True,
        )

        # Player row (bottom)
        p_color_name = "White" if player_color == chess.WHITE else "Black"
        p_symbol = "♔" if player_color == chess.WHITE else "♚"
        p_caps = black_caps if player_color == chess.WHITE else white_caps
        adv_p = f"  +{adv}" if adv > 0 and player_color == chess.WHITE else \
                f"  +{abs(adv)}" if adv < 0 and player_color == chess.BLACK else ""
        st.markdown(
            f"**{p_symbol} You ({p_color_name})**"
            f"<span style='color:#f59e0b;font-weight:700'>{adv_p}</span>"
            f"<div class='cap-row'>{''.join(p_caps)}&nbsp;</div>",
            unsafe_allow_html=True,
        )

        # ── Move input ────────────────────────────────────────────────────────
        if not board.is_game_over() and not is_ai_turn:
            st.markdown("---")
            mc1, mc2, mc3 = st.columns([5, 5, 2])

            # From-square selectbox
            movable = sorted(
                {m.from_square for m in board.legal_moves if board.piece_at(m.from_square).color == player_color},
                key=lambda sq: chess.square_name(sq),
            )
            from_opts = {piece_label(board, sq): sq for sq in movable}

            with mc1:
                from_label = st.selectbox(
                    "Select piece",
                    list(from_opts.keys()),
                    key="from_select",
                    label_visibility="collapsed",
                    placeholder="Select piece…",
                )
            from_sq = from_opts.get(from_label)
            st.session_state["_selected_from_sq"] = from_sq

            # To-square selectbox
            with mc2:
                if from_sq is not None:
                    legal_tos = sorted(
                        {m.to_square for m in board.legal_moves if m.from_square == from_sq},
                        key=lambda sq: chess.square_name(sq),
                    )
                    to_opts = {chess.square_name(sq).upper(): sq for sq in legal_tos}
                    to_label = st.selectbox(
                        "Move to",
                        list(to_opts.keys()),
                        key="to_select",
                        label_visibility="collapsed",
                        placeholder="Move to…",
                    )
                    to_sq = to_opts.get(to_label)
                else:
                    st.selectbox("Move to", [], key="to_select",
                                 disabled=True, label_visibility="collapsed",
                                 placeholder="Move to…")
                    to_sq = None

            # Make Move button
            with mc3:
                if st.button("▶ Move", type="primary", use_container_width=True,
                             disabled=(from_sq is None or to_sq is None)):
                    piece = board.piece_at(from_sq)
                    is_promo = (
                        piece and piece.piece_type == chess.PAWN and (
                            (player_color == chess.WHITE and chess.square_rank(to_sq) == 7) or
                            (player_color == chess.BLACK and chess.square_rank(to_sq) == 0)
                        )
                    )
                    move = chess.Move(from_sq, to_sq,
                                      promotion=chess.QUEEN if is_promo else None)
                    if move in board.legal_moves:
                        san = board.san(move)
                        board.push(move)
                        st.session_state.last_move = move
                        st.session_state.move_history.append(san)
                        st.session_state["_selected_from_sq"] = None
                        st.rerun()

    # ── Controls column ───────────────────────────────────────────────────────
    with col_ctrl:
        # Difficulty
        st.markdown("**Difficulty**")
        diff_map = {"🟢 Easy": "easy", "🟡 Medium": "medium", "🔴 Hard": "hard"}
        diff_label = st.radio(
            "Difficulty",
            list(diff_map.keys()),
            index=list(diff_map.values()).index(st.session_state.difficulty),
            horizontal=True,
            label_visibility="collapsed",
        )
        new_diff = diff_map[diff_label]
        if new_diff != st.session_state.difficulty:
            st.session_state.difficulty = new_diff
            _new_game()
            st.rerun()

        # Color
        st.markdown("**Play as**")
        color_map = {"♔ White": chess.WHITE, "♚ Black": chess.BLACK}
        color_label = st.radio(
            "Color",
            list(color_map.keys()),
            index=0 if player_color == chess.WHITE else 1,
            horizontal=True,
            label_visibility="collapsed",
        )
        new_color = color_map[color_label]
        if new_color != player_color:
            st.session_state.player_color = new_color
            _new_game()
            st.rerun()

        # Action buttons
        b1, b2 = st.columns(2)
        with b1:
            if st.button("⟳ New Game", use_container_width=True):
                _new_game()
                st.rerun()
        with b2:
            if st.button("↩ Undo", use_container_width=True,
                         disabled=len(board.move_stack) < 2):
                _undo()
                st.rerun()

        st.markdown("---")

        # Move history
        st.markdown("**📋 Move History**")
        st.markdown(_render_history(st.session_state.move_history), unsafe_allow_html=True)

        st.markdown("---")

        # Captured pieces summary
        white_caps, black_caps = get_captured_pieces(board)
        st.markdown("**Captured Pieces**")
        st.markdown(
            f"<span style='font-size:11px;color:#94a3b8'>White captured:</span> "
            f"<span style='font-size:18px'>{''.join(black_caps) or '—'}</span><br>"
            f"<span style='font-size:11px;color:#94a3b8'>Black captured:</span> "
            f"<span style='font-size:18px'>{''.join(white_caps) or '—'}</span>",
            unsafe_allow_html=True,
        )


render()
