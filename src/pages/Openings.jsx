import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Chess } from 'chess.js'
import { Chessboard } from 'react-chessboard'
import OpeningCard from '../components/OpeningCard'
import { OPENINGS } from '../engine/openings'

const LEVELS = ['all', 'beginner', 'intermediate', 'advanced']

export default function Openings() {
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')
  const [practiceOpening, setPracticeOpening] = useState(null)
  const [practiceStep, setPracticeStep] = useState(0)
  const [chess] = useState(() => new Chess())
  const [practiceFen, setPracticeFen] = useState('')

  const filtered = OPENINGS.filter(
    (o) => filter === 'all' || o.level === filter
  )

  function startPractice(opening) {
    chess.reset()
    setPracticeStep(0)
    setPracticeFen(chess.fen())
    setPracticeOpening(opening)
  }

  function stepForward() {
    if (!practiceOpening) return
    if (practiceStep >= practiceOpening.moves.length) return

    const move = practiceOpening.moves[practiceStep]
    const from = move.slice(0, 2)
    const to = move.slice(2, 4)
    const promotion = move.length === 5 ? move[4] : undefined

    chess.move({ from, to, ...(promotion ? { promotion } : {}) })
    setPracticeFen(chess.fen())
    setPracticeStep((s) => s + 1)
  }

  function stepBack() {
    if (practiceStep === 0) return
    chess.undo()
    setPracticeFen(chess.fen())
    setPracticeStep((s) => s - 1)
  }

  function closePractice() {
    setPracticeOpening(null)
    chess.reset()
    setPracticeStep(0)
  }

  function practiceInGame() {
    closePractice()
    navigate('/play')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">Chess Openings</h1>
        <p className="text-chess-light max-w-xl mx-auto">
          Master the opening phase with these essential opening systems. Study the theory,
          understand the ideas, then practice on the board.
        </p>
      </div>

      {/* Level filter */}
      <div className="flex items-center justify-center gap-2 mb-8 flex-wrap">
        {LEVELS.map((lvl) => (
          <button
            key={lvl}
            onClick={() => setFilter(lvl)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-all border ${
              filter === lvl
                ? 'bg-chess-accent text-chess-dark border-chess-accent'
                : 'border-chess-border text-chess-muted hover:border-chess-light hover:text-chess-light'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map((opening) => (
          <OpeningCard key={opening.id} opening={opening} onPractice={startPractice} />
        ))}
      </div>

      {/* Practice Modal */}
      {practiceOpening && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-chess-panel border border-chess-border rounded-2xl shadow-2xl w-full max-w-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-chess-border">
              <div>
                <h2 className="text-xl font-bold text-white">{practiceOpening.name}</h2>
                <p className="text-chess-muted text-sm mt-0.5">
                  Step {practiceStep} / {practiceOpening.moves.length}
                </p>
              </div>
              <button
                onClick={closePractice}
                className="w-8 h-8 rounded-lg bg-chess-border hover:bg-chess-muted flex items-center justify-center text-chess-light transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Board + Controls */}
            <div className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <div className="w-full sm:w-72 shrink-0">
                  <Chessboard
                    position={practiceFen}
                    arePiecesDraggable={false}
                    customBoardStyle={{ borderRadius: '8px', boxShadow: '0 0 0 2px #334155' }}
                    customDarkSquareStyle={{ backgroundColor: '#1e3a5f' }}
                    customLightSquareStyle={{ backgroundColor: '#4a90d9' }}
                    animationDuration={250}
                  />
                </div>

                <div className="flex-1 space-y-4">
                  {/* Move sequence */}
                  <div>
                    <p className="text-xs font-semibold text-chess-muted uppercase tracking-wider mb-2">Moves</p>
                    <div className="flex flex-wrap gap-1.5">
                      {practiceOpening.movesAlgebraic.map((move, i) => (
                        <span
                          key={i}
                          className={`font-mono text-xs px-2 py-1 rounded border ${
                            i < practiceStep
                              ? 'bg-chess-accent/20 border-chess-accent text-chess-accent'
                              : i === practiceStep
                              ? 'bg-chess-border border-chess-light text-white'
                              : 'bg-chess-dark border-chess-border text-chess-muted'
                          }`}
                        >
                          {i % 2 === 0 ? `${Math.floor(i / 2) + 1}.` : ''} {move}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Step description */}
                  {practiceStep < practiceOpening.moves.length ? (
                    <div className="p-3 rounded-lg bg-chess-dark border border-chess-border">
                      <p className="text-xs text-chess-muted mb-1">Next move</p>
                      <p className="text-white font-mono font-semibold">
                        {practiceOpening.movesAlgebraic[practiceStep]}
                      </p>
                    </div>
                  ) : (
                    <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/30">
                      <p className="text-green-400 text-sm font-semibold">Opening complete! ✓</p>
                      <p className="text-chess-light text-xs mt-1">{practiceOpening.mainIdea}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={stepBack}
                  disabled={practiceStep === 0}
                  className="btn-secondary flex-1"
                >
                  ← Back
                </button>
                <button
                  onClick={stepForward}
                  disabled={practiceStep >= practiceOpening.moves.length}
                  className="btn-primary flex-1"
                >
                  Next Move →
                </button>
                <button
                  onClick={practiceInGame}
                  className="btn-secondary flex items-center gap-1.5 px-3"
                  title="Play this opening live"
                >
                  ⚔ Play
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
