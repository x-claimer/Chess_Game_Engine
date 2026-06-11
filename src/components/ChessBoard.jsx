import React, { useState, useCallback, useEffect, useRef } from 'react'
import { Chessboard } from 'react-chessboard'
import { Chess } from 'chess.js'
import { getAIMove } from '../engine/ai'

export default function ChessBoard({
  difficulty,
  playerColor,
  onMoveMade,
  onGameOver,
  gameKey,
}) {
  const [chess] = useState(() => new Chess())
  const [fen, setFen] = useState(chess.fen())
  const [selectedSquare, setSelectedSquare] = useState(null)
  const [legalMoveSquares, setLegalMoveSquares] = useState({})
  const [lastMove, setLastMove] = useState(null)
  const [isAIThinking, setIsAIThinking] = useState(false)
  const aiTimeoutRef = useRef(null)

  const aiColor = playerColor === 'white' ? 'b' : 'w'

  const getGameStatus = useCallback(() => {
    if (chess.isCheckmate()) {
      const winner = chess.turn() === 'w' ? 'Black' : 'White'
      return { type: 'checkmate', message: `Checkmate! ${winner} wins! 🏆` }
    }
    if (chess.isStalemate()) return { type: 'draw', message: 'Stalemate — Draw!' }
    if (chess.isInsufficientMaterial()) return { type: 'draw', message: 'Insufficient material — Draw!' }
    if (chess.isThreefoldRepetition()) return { type: 'draw', message: 'Threefold repetition — Draw!' }
    if (chess.isDraw()) return { type: 'draw', message: 'Draw!' }
    if (chess.inCheck()) {
      return { type: 'check', message: `${chess.turn() === 'w' ? 'White' : 'Black'} is in check!` }
    }
    return { type: 'playing', message: `${chess.turn() === 'w' ? 'White' : 'Black'}'s turn` }
  }, [chess])

  const syncState = useCallback(() => {
    setFen(chess.fen())
    const status = getGameStatus()
    onMoveMade({
      history: chess.history(),
      capturedWhite: getCapturedPieces('w'),
      capturedBlack: getCapturedPieces('b'),
      status,
    })
    if (chess.isGameOver()) onGameOver(status)
  }, [chess, getGameStatus, onMoveMade, onGameOver])

  // Derive captured pieces from history
  function getCapturedPieces(capturedColor) {
    const pieces = []
    chess.history({ verbose: true }).forEach((move) => {
      if (move.captured && move.color !== capturedColor) {
        pieces.push(move.captured)
      }
    })
    return pieces
  }

  // Reset when gameKey changes
  useEffect(() => {
    clearTimeout(aiTimeoutRef.current)
    chess.reset()
    setFen(chess.fen())
    setSelectedSquare(null)
    setLegalMoveSquares({})
    setLastMove(null)
    setIsAIThinking(false)
    syncState()
  }, [gameKey]) // eslint-disable-line

  // AI turn trigger
  useEffect(() => {
    if (chess.isGameOver()) return
    if (chess.turn() !== aiColor) return

    setIsAIThinking(true)
    const delay = difficulty === 'hard' ? 400 : 200

    aiTimeoutRef.current = setTimeout(() => {
      const move = getAIMove(chess.fen(), difficulty)
      if (move) {
        chess.move(move)
        setLastMove({ from: move.from, to: move.to })
        setSelectedSquare(null)
        setLegalMoveSquares({})
        syncState()
      }
      setIsAIThinking(false)
    }, delay)

    return () => clearTimeout(aiTimeoutRef.current)
  }, [fen, aiColor, difficulty]) // eslint-disable-line

  // Expose undo
  useEffect(() => {
    window.__chessUndo = () => {
      if (chess.history().length < 2) return false
      chess.undo() // undo AI move
      chess.undo() // undo player move
      setSelectedSquare(null)
      setLegalMoveSquares({})
      setLastMove(null)
      syncState()
      return true
    }
    return () => { delete window.__chessUndo }
  }, [chess, syncState])

  function onSquareClick(square) {
    if (chess.turn() === aiColor || chess.isGameOver() || isAIThinking) return

    if (selectedSquare === square) {
      setSelectedSquare(null)
      setLegalMoveSquares({})
      return
    }

    if (selectedSquare) {
      const result = tryMove(selectedSquare, square)
      if (!result) {
        // Maybe selecting own piece
        const piece = chess.get(square)
        if (piece && piece.color === chess.turn()) {
          selectSquare(square)
        } else {
          setSelectedSquare(null)
          setLegalMoveSquares({})
        }
      }
      return
    }

    const piece = chess.get(square)
    if (piece && piece.color === chess.turn()) {
      selectSquare(square)
    }
  }

  function selectSquare(square) {
    setSelectedSquare(square)
    const moves = chess.moves({ square, verbose: true })
    const highlights = {}
    moves.forEach((m) => {
      highlights[m.to] = {
        background: chess.get(m.to)
          ? 'radial-gradient(circle, rgba(245,158,11,0.5) 0%, rgba(245,158,11,0.1) 70%)'
          : 'radial-gradient(circle, rgba(245,158,11,0.4) 25%, transparent 26%)',
        borderRadius: '50%',
      }
    })
    setLegalMoveSquares(highlights)
  }

  function tryMove(from, to) {
    const possibleMoves = chess.moves({ square: from, verbose: true })
    const isPromotion = possibleMoves.some(
      (m) => m.to === to && m.flags.includes('p')
    )

    const moveObj = { from, to, ...(isPromotion ? { promotion: 'q' } : {}) }
    const result = chess.move(moveObj)

    if (result) {
      setLastMove({ from, to })
      setSelectedSquare(null)
      setLegalMoveSquares({})
      syncState()
      return true
    }
    return false
  }

  function onPieceDrop(from, to) {
    if (chess.turn() === aiColor || chess.isGameOver() || isAIThinking) return false
    return tryMove(from, to)
  }

  // Highlight squares
  const customSquareStyles = {}

  if (lastMove) {
    customSquareStyles[lastMove.from] = { backgroundColor: 'rgba(245,158,11,0.25)' }
    customSquareStyles[lastMove.to] = { backgroundColor: 'rgba(245,158,11,0.35)' }
  }
  if (selectedSquare) {
    customSquareStyles[selectedSquare] = { backgroundColor: 'rgba(245,158,11,0.5)' }
  }
  Object.assign(customSquareStyles, legalMoveSquares)

  // King in check highlight
  if (chess.inCheck()) {
    const board = chess.board()
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const p = board[r][f]
        if (p && p.type === 'k' && p.color === chess.turn()) {
          const file = String.fromCharCode(97 + f)
          const rank = String(8 - r)
          customSquareStyles[file + rank] = {
            backgroundColor: 'rgba(239,68,68,0.6)',
            boxShadow: 'inset 0 0 8px rgba(239,68,68,0.8)',
          }
        }
      }
    }
  }

  const boardOrientation = playerColor === 'black' ? 'black' : 'white'

  return (
    <div className="chess-board-wrapper relative select-none">
      {isAIThinking && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/20 rounded-lg pointer-events-none">
          <div className="bg-chess-dark/90 border border-chess-border px-4 py-2 rounded-lg text-sm text-chess-accent font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-chess-accent animate-pulse" />
            AI thinking…
          </div>
        </div>
      )}
      <Chessboard
        position={fen}
        onSquareClick={onSquareClick}
        onPieceDrop={onPieceDrop}
        boardOrientation={boardOrientation}
        customSquareStyles={customSquareStyles}
        customBoardStyle={{
          borderRadius: '8px',
          boxShadow: '0 0 0 2px #334155',
        }}
        customDarkSquareStyle={{ backgroundColor: '#1e3a5f' }}
        customLightSquareStyle={{ backgroundColor: '#4a90d9' }}
        animationDuration={150}
        arePremovesAllowed={false}
      />
    </div>
  )
}
