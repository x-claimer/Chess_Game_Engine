import React, { useState } from 'react'

const LEVEL_BADGES = {
  beginner: { label: 'Beginner', bg: 'bg-green-500/15 text-green-400 border-green-500/30' },
  intermediate: { label: 'Intermediate', bg: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30' },
  advanced: { label: 'Advanced', bg: 'bg-red-500/15 text-red-400 border-red-500/30' },
}

export default function OpeningCard({ opening, onPractice }) {
  const [expanded, setExpanded] = useState(false)
  const badge = LEVEL_BADGES[opening.level]

  return (
    <div className="opening-card panel hover:border-chess-accent/50 cursor-pointer group">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`badge border ${badge.bg}`}>{badge.label}</span>
            <span className="text-xs text-chess-muted font-mono">{opening.eco}</span>
          </div>
          <h3 className="text-lg font-bold text-white group-hover:text-chess-accent transition-colors">
            {opening.name}
          </h3>
        </div>
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${opening.color} flex items-center justify-center text-2xl shrink-0 shadow-lg`}>
          ♟
        </div>
      </div>

      {/* Move sequence */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {opening.movesAlgebraic.map((move, i) => (
          <span
            key={i}
            className="font-mono text-xs px-2 py-1 rounded bg-chess-dark border border-chess-border text-chess-accent"
          >
            {i % 2 === 0 ? `${Math.floor(i / 2) + 1}.` : ''} {move}
          </span>
        ))}
      </div>

      {/* Description */}
      <p className="text-sm text-chess-light leading-relaxed mb-3">{opening.description}</p>

      {/* Expandable details */}
      <button
        className="text-xs text-chess-muted hover:text-chess-light transition-colors mb-2"
        onClick={(e) => { e.stopPropagation(); setExpanded(!expanded) }}
      >
        {expanded ? '▲ Less details' : '▼ More details'}
      </button>

      {expanded && (
        <div className="space-y-3 border-t border-chess-border pt-3">
          <div>
            <p className="text-xs font-semibold text-chess-muted uppercase tracking-wider mb-1">Main Idea</p>
            <p className="text-sm text-chess-light">{opening.mainIdea}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-1.5">Pros</p>
              <ul className="space-y-1">
                {opening.pros.map((pro, i) => (
                  <li key={i} className="text-xs text-chess-light flex items-start gap-1.5">
                    <span className="text-green-400 mt-0.5 shrink-0">+</span> {pro}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-1.5">Cons</p>
              <ul className="space-y-1">
                {opening.cons.map((con, i) => (
                  <li key={i} className="text-xs text-chess-light flex items-start gap-1.5">
                    <span className="text-red-400 mt-0.5 shrink-0">−</span> {con}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Practice button */}
      <button
        onClick={() => onPractice(opening)}
        className="mt-3 w-full btn-primary text-sm py-2 flex items-center justify-center gap-2"
      >
        <span>▶</span> Practice Opening
      </button>
    </div>
  )
}
