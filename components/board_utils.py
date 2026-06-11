import chess
import chess.svg

_PIECE_UNICODE = {
    'P': '♙', 'N': '♘', 'B': '♗', 'R': '♖', 'Q': '♕', 'K': '♔',
    'p': '♟', 'n': '♞', 'b': '♝', 'r': '♜', 'q': '♛', 'k': '♚',
}

_PIECE_NAME = {
    chess.PAWN: 'Pawn', chess.KNIGHT: 'Knight', chess.BISHOP: 'Bishop',
    chess.ROOK: 'Rook', chess.QUEEN: 'Queen', chess.KING: 'King',
}


def render_board_svg(
    board: chess.Board,
    selected_sq: int | None = None,
    last_move: chess.Move | None = None,
    flip: bool = False,
    size: int = 440,
) -> str:
    """Return SVG string for the current board position."""
    # Highlight legal move targets for the selected piece
    squares = chess.SquareSet()
    if selected_sq is not None:
        for m in board.legal_moves:
            if m.from_square == selected_sq:
                squares.add(m.to_square)

    check_sq = board.king(board.turn) if board.is_check() else None

    svg = chess.svg.board(
        board,
        size=size,
        orientation=chess.BLACK if flip else chess.WHITE,
        lastmove=last_move,
        check=check_sq,
        squares=squares,
    )
    return svg


def piece_label(board: chess.Board, sq: int) -> str:
    """Human-readable label: '♙ Pawn (E2)'."""
    piece = board.piece_at(sq)
    if not piece:
        return chess.square_name(sq).upper()
    sym = _PIECE_UNICODE.get(piece.symbol(), '?')
    name = _PIECE_NAME.get(piece.piece_type, '')
    return f"{sym} {name} ({chess.square_name(sq).upper()})"


def get_captured_pieces(board: chess.Board):
    """Return (white_captures, black_captures) as lists of unicode symbols."""
    white_caps, black_caps = [], []
    tmp = chess.Board()

    _sym = {
        chess.PAWN:   ('♙', '♟'),
        chess.KNIGHT: ('♘', '♞'),
        chess.BISHOP: ('♗', '♝'),
        chess.ROOK:   ('♖', '♜'),
        chess.QUEEN:  ('♕', '♛'),
    }

    for move in board.move_stack:
        if tmp.is_capture(move):
            if tmp.is_en_passant(move):
                pt = chess.PAWN
                cap_color = not tmp.turn
            else:
                victim = tmp.piece_at(move.to_square)
                if not victim:
                    tmp.push(move)
                    continue
                pt = victim.piece_type
                cap_color = victim.color
            w_sym, b_sym = _sym.get(pt, ('?', '?'))
            if cap_color == chess.BLACK:
                white_caps.append(b_sym)
            else:
                black_caps.append(w_sym)
        tmp.push(move)

    return white_caps, black_caps


def material_advantage(white_caps, black_caps) -> int:
    _vals = {'♕': 9, '♛': 9, '♖': 5, '♜': 5, '♗': 3, '♝': 3, '♘': 3, '♞': 3, '♙': 1, '♟': 1}
    w = sum(_vals.get(s, 0) for s in white_caps)
    b = sum(_vals.get(s, 0) for s in black_caps)
    return w - b  # positive = white ahead
