import React from 'react'

const PIECE_SYMBOLS = {
  w: { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕' },
  b: { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛' },
}

const PIECE_VALUES = { q: 9, r: 5, b: 3, n: 3, p: 1 }

function getPieceValue(pieces) {
  return pieces.reduce((sum, p) => sum + (PIECE_VALUES[p] || 0), 0)
}

export default function CapturedPieces({ capturedWhite, capturedBlack }) {
  const whiteAdvantage = getPieceValue(capturedBlack) - getPieceValue(capturedWhite)

  const renderPieces = (pieces, color) => {
    const counts = {}
    pieces.forEach((p) => { counts[p] = (counts[p] || 0) + 1 })

    return Object.entries(counts).map(([type, count]) => (
      <span key={type} className="inline-flex items-center">
        {Array.from({ length: count }).map((_, i) => (
          <span key={i} className="text-base leading-none">
            {PIECE_SYMBOLS[color][type]}
          </span>
        ))}
      </span>
    ))
  }

  return (
    <div className="panel space-y-3">
      <h3 className="text-sm font-semibold text-chess-light uppercase tracking-wider">Captured Pieces</h3>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <span className="text-xs text-chess-muted w-12 shrink-0">White</span>
            <div className="flex flex-wrap gap-0.5 min-h-[24px]">
              {renderPieces(capturedWhite, 'b')}
              {capturedWhite.length === 0 && (
                <span className="text-chess-muted text-xs">—</span>
              )}
            </div>
          </div>
          {whiteAdvantage > 0 && (
            <span className="text-xs font-semibold text-chess-accent shrink-0">+{whiteAdvantage}</span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <span className="text-xs text-chess-muted w-12 shrink-0">Black</span>
            <div className="flex flex-wrap gap-0.5 min-h-[24px]">
              {renderPieces(capturedBlack, 'w')}
              {capturedBlack.length === 0 && (
                <span className="text-chess-muted text-xs">—</span>
              )}
            </div>
          </div>
          {whiteAdvantage < 0 && (
            <span className="text-xs font-semibold text-chess-accent shrink-0">+{Math.abs(whiteAdvantage)}</span>
          )}
        </div>
      </div>
    </div>
  )
}
