import React, { useState, useCallback } from 'react'
import ChessBoard from '../components/ChessBoard'
import GameControls from '../components/GameControls'
import MoveHistory from '../components/MoveHistory'
import CapturedPieces from '../components/CapturedPieces'

export default function Play() {
  const [difficulty, setDifficulty] = useState('medium')
  const [playerColor, setPlayerColor] = useState('white')
  const [gameKey, setGameKey] = useState(0)
  const [gameData, setGameData] = useState({
    history: [],
    capturedWhite: [],
    capturedBlack: [],
    status: { type: 'playing', message: "White's turn" },
  })

  const handleMoveMade = useCallback((data) => {
    setGameData(data)
  }, [])

  const handleGameOver = useCallback((status) => {
    setGameData((prev) => ({ ...prev, status }))
  }, [])

  const handleRestart = useCallback((color) => {
    setPlayerColor(color || playerColor)
    setGameKey((k) => k + 1)
    setGameData({ history: [], capturedWhite: [], capturedBlack: [], status: { type: 'playing', message: "White's turn" } })
  }, [playerColor])

  const handleUndo = useCallback(() => {
    window.__chessUndo?.()
  }, [])

  const canUndo = gameData.history.length >= 2

  const statusBadge = {
    playing: 'bg-chess-accent/10 text-chess-accent border-chess-accent/30',
    check: 'bg-red-500/10 text-red-400 border-red-500/30',
    checkmate: 'bg-green-500/10 text-green-400 border-green-500/30',
    draw: 'bg-chess-border text-chess-light border-chess-muted',
    win: 'bg-green-500/10 text-green-400 border-green-500/30',
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Play vs AI</h1>
          <p className="text-chess-muted text-sm mt-0.5">
            Difficulty: <span className="text-chess-accent font-medium capitalize">{difficulty}</span>
          </p>
        </div>
        <div className={`badge border px-3 py-1.5 text-sm font-semibold ${statusBadge[gameData.status.type] || statusBadge.playing}`}>
          {gameData.status.message}
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] xl:grid-cols-[1fr_320px] gap-6">
        {/* Board */}
        <div className="flex flex-col items-center gap-4">
          {/* Opponent indicator */}
          <div className="w-full flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-chess-panel border border-chess-border flex items-center justify-center text-lg">
                {playerColor === 'white' ? '♚' : '♔'}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">ChessBot AI</p>
                <p className="text-xs text-chess-muted capitalize">{difficulty}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex gap-0.5">
                {gameData.capturedWhite.slice(0, 8).map((p, i) => (
                  <span key={i} className="text-xs">{p === 'q' ? '♛' : p === 'r' ? '♜' : p === 'b' ? '♝' : p === 'n' ? '♞' : '♟'}</span>
                ))}
              </div>
            </div>
          </div>

          <ChessBoard
            key={gameKey}
            difficulty={difficulty}
            playerColor={playerColor}
            onMoveMade={handleMoveMade}
            onGameOver={handleGameOver}
            gameKey={gameKey}
          />

          {/* Player indicator */}
          <div className="w-full flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-chess-accent/20 border border-chess-accent/50 flex items-center justify-center text-lg">
                {playerColor === 'white' ? '♔' : '♚'}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">You</p>
                <p className="text-xs text-chess-muted capitalize">{playerColor}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex gap-0.5">
                {gameData.capturedBlack.slice(0, 8).map((p, i) => (
                  <span key={i} className="text-xs">{p === 'q' ? '♕' : p === 'r' ? '♖' : p === 'b' ? '♗' : p === 'n' ? '♘' : '♙'}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="flex flex-col gap-4">
          <GameControls
            difficulty={difficulty}
            onDifficultyChange={(d) => { setDifficulty(d); handleRestart(playerColor) }}
            onRestart={handleRestart}
            onUndo={handleUndo}
            canUndo={canUndo}
            playerColor={playerColor}
            onFlipBoard={setPlayerColor}
            gameStatus={gameData.status}
          />

          <CapturedPieces
            capturedWhite={gameData.capturedWhite}
            capturedBlack={gameData.capturedBlack}
          />

          <div className="flex-1 min-h-0" style={{ minHeight: '200px' }}>
            <MoveHistory moves={gameData.history} />
          </div>
        </div>
      </div>
    </div>
  )
}
