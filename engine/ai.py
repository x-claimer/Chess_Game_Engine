import chess
import random
from .evaluation import evaluate_board, PIECE_VALUES


def _order_moves(board: chess.Board):
    """MVV-LVA ordering: high-value captures first, then quiet moves."""
    captures, quiet = [], []
    for move in board.legal_moves:
        if board.is_capture(move):
            victim = board.piece_at(move.to_square)
            attacker = board.piece_at(move.from_square)
            v = PIECE_VALUES.get(victim.piece_type, 100) if victim else 100
            a = PIECE_VALUES.get(attacker.piece_type, 100) if attacker else 100
            captures.append((move, v - a))
        else:
            quiet.append(move)
    captures.sort(key=lambda x: x[1], reverse=True)
    return [m for m, _ in captures] + quiet


def _minimax(board: chess.Board, depth: int, alpha: float, beta: float, maximizing: bool) -> float:
    if depth == 0 or board.is_game_over():
        return evaluate_board(board)

    if maximizing:
        best = float('-inf')
        for move in _order_moves(board):
            board.push(move)
            val = _minimax(board, depth - 1, alpha, beta, False)
            board.pop()
            if val > best:
                best = val
            if best > alpha:
                alpha = best
            if beta <= alpha:
                break
        return best
    else:
        best = float('inf')
        for move in _order_moves(board):
            board.push(move)
            val = _minimax(board, depth - 1, alpha, beta, True)
            board.pop()
            if val < best:
                best = val
            if best < beta:
                beta = best
            if beta <= alpha:
                break
        return best


def _best_move(board: chess.Board, depth: int) -> chess.Move:
    maximizing = board.turn == chess.WHITE
    best_score = float('-inf') if maximizing else float('inf')
    best_move = None

    moves = _order_moves(board)
    # Shuffle top slice for variety at equal scores
    top = min(6, len(moves))
    random.shuffle(moves[:top])

    for move in moves:
        board.push(move)
        score = _minimax(board, depth - 1, float('-inf'), float('inf'), not maximizing)
        board.pop()
        if (maximizing and score > best_score) or (not maximizing and score < best_score):
            best_score = score
            best_move = move

    return best_move


def get_ai_move(fen: str, difficulty: str) -> chess.Move | None:
    """Return a chess.Move for the current position."""
    board = chess.Board(fen)
    if board.is_game_over():
        return None
    if difficulty == 'easy':
        return random.choice(list(board.legal_moves))
    if difficulty == 'medium':
        return _best_move(board, 2)
    # hard
    return _best_move(board, 3)
