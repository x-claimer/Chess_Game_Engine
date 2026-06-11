import { Chess } from 'chess.js'
import { evaluateBoard } from './evaluation'

// Easy: random legal move
function getRandomMove(chess) {
  const moves = chess.moves({ verbose: true })
  if (!moves.length) return null
  return moves[Math.floor(Math.random() * moves.length)]
}

// Minimax with alpha-beta pruning
function minimax(chess, depth, alpha, beta, isMaximizing) {
  if (depth === 0 || chess.isGameOver()) {
    return evaluateBoard(chess)
  }

  const moves = chess.moves({ verbose: true })

  if (isMaximizing) {
    let maxEval = -Infinity
    for (const move of moves) {
      chess.move(move)
      const evalScore = minimax(chess, depth - 1, alpha, beta, false)
      chess.undo()
      maxEval = Math.max(maxEval, evalScore)
      alpha = Math.max(alpha, evalScore)
      if (beta <= alpha) break
    }
    return maxEval
  } else {
    let minEval = Infinity
    for (const move of moves) {
      chess.move(move)
      const evalScore = minimax(chess, depth - 1, alpha, beta, true)
      chess.undo()
      minEval = Math.min(minEval, evalScore)
      beta = Math.min(beta, evalScore)
      if (beta <= alpha) break
    }
    return minEval
  }
}

function getBestMove(chess, depth) {
  const moves = chess.moves({ verbose: true })
  if (!moves.length) return null

  const isMaximizing = chess.turn() === 'w'
  let bestMove = null
  let bestScore = isMaximizing ? -Infinity : Infinity

  // Shuffle moves for variety at equal scores
  const shuffled = [...moves].sort(() => Math.random() - 0.5)

  for (const move of shuffled) {
    chess.move(move)
    const score = minimax(chess, depth - 1, -Infinity, Infinity, !isMaximizing)
    chess.undo()

    if (isMaximizing ? score > bestScore : score < bestScore) {
      bestScore = score
      bestMove = move
    }
  }

  return bestMove
}

// Public API: returns a move object { from, to, promotion? }
export function getAIMove(fen, difficulty) {
  const chess = new Chess(fen)

  if (chess.isGameOver()) return null

  switch (difficulty) {
    case 'easy':
      return getRandomMove(chess)
    case 'medium':
      return getBestMove(chess, 2)
    case 'hard':
      return getBestMove(chess, 4)
    default:
      return getRandomMove(chess)
  }
}
