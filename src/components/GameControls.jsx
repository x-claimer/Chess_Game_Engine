import React from 'react'

const DIFFICULTY_OPTIONS = [
  { value: 'easy', label: 'Easy', desc: 'Random moves', color: 'text-green-400' },
  { value: 'medium', label: 'Medium', desc: 'Depth 2', color: 'text-yellow-400' },
  { value: 'hard', label: 'Hard', desc: 'Depth 4 + α-β', color: 'text-red-400' },
]

export default function GameControls({
  difficulty,
  onDifficultyChange,
  onRestart,
  onUndo,
  canUndo,
  playerColor,
  onFlipBoard,
  gameStatus,
}) {
  return (
    <div className="panel space-y-4">
      <h3 className="text-sm font-semibold text-chess-light uppercase tracking-wider">Game Controls</h3>

      {/* Difficulty */}
      <div className="space-y-2">
        <p className="text-xs text-chess-muted font-medium">Difficulty</p>
        <div className="grid grid-cols-3 gap-1.5">
          {DIFFICULTY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onDifficultyChange(opt.value)}
              className={`py-2 px-1 rounded-lg text-xs font-medium transition-all border ${
                difficulty === opt.value
                  ? `border-chess-accent bg-chess-accent/10 ${opt.color}`
                  : 'border-chess-border text-chess-muted hover:border-chess-light hover:text-chess-light'
              }`}
            >
              <div className="font-semibold">{opt.label}</div>
              <div className="text-[10px] opacity-70 mt-0.5">{opt.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Player Color */}
      <div className="space-y-2">
        <p className="text-xs text-chess-muted font-medium">Play as</p>
        <div className="grid grid-cols-2 gap-1.5">
          {['white', 'black'].map((color) => (
            <button
              key={color}
              onClick={() => { onFlipBoard(color); onRestart(color); }}
              className={`py-2 rounded-lg text-xs font-semibold transition-all border ${
                playerColor === color
                  ? 'border-chess-accent bg-chess-accent/10 text-chess-accent'
                  : 'border-chess-border text-chess-muted hover:border-chess-light hover:text-chess-light'
              }`}
            >
              {color === 'white' ? '♔ White' : '♚ Black'}
            </button>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="btn-secondary text-sm flex items-center justify-center gap-1.5"
        >
          <span>↩</span> Undo
        </button>
        <button
          onClick={() => onRestart(playerColor)}
          className="btn-primary text-sm flex items-center justify-center gap-1.5"
        >
          <span>⟳</span> New Game
        </button>
      </div>

      {/* Game Status */}
      {gameStatus && (
        <div
          className={`text-center py-2.5 px-3 rounded-lg text-sm font-semibold ${
            gameStatus.type === 'checkmate' || gameStatus.type === 'win'
              ? 'bg-green-500/10 text-green-400 border border-green-500/30'
              : gameStatus.type === 'check'
              ? 'bg-red-500/10 text-red-400 border border-red-500/30'
              : gameStatus.type === 'draw'
              ? 'bg-chess-border text-chess-light border border-chess-muted'
              : 'bg-chess-accent/10 text-chess-accent border border-chess-accent/30'
          }`}
        >
          {gameStatus.message}
        </div>
      )}
    </div>
  )
}
