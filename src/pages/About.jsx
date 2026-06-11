import React from 'react'
import { Link } from 'react-router-dom'

const TECH_STACK = [
  { name: 'React 18', desc: 'UI component framework with hooks', icon: '⚛' },
  { name: 'Vite', desc: 'Lightning-fast build tool & dev server', icon: '⚡' },
  { name: 'Tailwind CSS', desc: 'Utility-first CSS framework for styling', icon: '🎨' },
  { name: 'react-chessboard', desc: 'Drag & drop chessboard component', icon: '♟' },
  { name: 'chess.js', desc: 'Chess rules, move validation, game logic', icon: '♛' },
  { name: 'React Router v6', desc: 'Client-side routing between pages', icon: '🔀' },
]

const AI_LEVELS = [
  {
    level: 'Easy',
    color: 'text-green-400',
    border: 'border-green-500/30 bg-green-500/5',
    desc: 'Selects a random legal move from all available options. Great for learning and beginners.',
    depth: '—',
  },
  {
    level: 'Medium',
    color: 'text-yellow-400',
    border: 'border-yellow-500/30 bg-yellow-500/5',
    desc: 'Uses Minimax at depth 2 with material and positional evaluation. A decent challenge.',
    depth: '2',
  },
  {
    level: 'Hard',
    color: 'text-red-400',
    border: 'border-red-500/30 bg-red-500/5',
    desc: 'Minimax at depth 4 with Alpha-Beta pruning and piece-square tables for positional bonus.',
    depth: '4 + α-β',
  },
]

const FEATURES = [
  { icon: '🎮', title: 'Play vs AI', desc: 'Full legal move validation, drag-and-drop interface' },
  { icon: '↩', title: 'Undo Move', desc: 'Take back your last move and re-think' },
  { icon: '📚', title: '6 Openings', desc: 'Study and practice classic opening systems' },
  { icon: '♟', title: 'Step Practice', desc: 'Walk through opening moves one step at a time' },
  { icon: '📋', title: 'Move History', desc: 'Full algebraic notation move log' },
  { icon: '⚡', title: 'Legal Highlights', desc: 'Click a piece to see all legal move squares' },
]

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero */}
      <div className="text-center mb-14">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-chess-accent/10 border border-chess-accent/30 text-5xl mb-6">
          ♞
        </div>
        <h1 className="text-4xl font-bold text-white mb-3">Chess Engine</h1>
        <p className="text-chess-light text-lg max-w-lg mx-auto leading-relaxed">
          A full-stack chess web application built with React, featuring a Minimax AI engine and
          an interactive openings learning library.
        </p>
        <div className="flex items-center justify-center gap-3 mt-6">
          <Link to="/play" className="btn-primary px-6">
            Start Playing
          </Link>
          <Link to="/openings" className="btn-secondary px-6">
            Learn Openings
          </Link>
        </div>
      </div>

      {/* Features */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
          <span className="text-chess-accent">✦</span> Features
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="panel flex items-start gap-3">
              <span className="text-2xl shrink-0">{f.icon}</span>
              <div>
                <p className="text-sm font-semibold text-white">{f.title}</p>
                <p className="text-xs text-chess-muted mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* AI Levels */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
          <span className="text-chess-accent">✦</span> AI Engine
        </h2>
        <p className="text-chess-light text-sm mb-5">
          The AI uses the <strong className="text-white">Minimax algorithm with Alpha-Beta pruning</strong>.
          Board evaluation combines material count (piece values in centipawns) and piece-square tables
          that reward good positional placement for each piece type.
        </p>
        <div className="space-y-3">
          {AI_LEVELS.map((ai) => (
            <div key={ai.level} className={`panel border ${ai.border} flex items-start gap-4`}>
              <div className="text-center shrink-0 w-16">
                <p className={`text-lg font-bold ${ai.color}`}>{ai.level}</p>
                <p className="text-xs text-chess-muted">depth {ai.depth}</p>
              </div>
              <p className="text-sm text-chess-light leading-relaxed">{ai.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
          <span className="text-chess-accent">✦</span> Tech Stack
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TECH_STACK.map((t) => (
            <div key={t.name} className="panel flex items-center gap-3">
              <span className="text-2xl w-8 text-center">{t.icon}</span>
              <div>
                <p className="text-sm font-semibold text-white">{t.name}</p>
                <p className="text-xs text-chess-muted">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer note */}
      <div className="text-center text-chess-muted text-sm pt-6 border-t border-chess-border">
        <p>Built as a portfolio project · MIT License</p>
        <p className="mt-1">
          <a
            href="https://github.com"
            className="text-chess-accent hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            View on GitHub
          </a>
        </p>
      </div>
    </div>
  )
}
