import React from 'react'
import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/play', label: 'Play' },
  { to: '/openings', label: 'Openings' },
  { to: '/about', label: 'About' },
]

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-chess-dark/95 backdrop-blur-sm border-b border-chess-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <NavLink to="/play" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-chess-accent flex items-center justify-center text-chess-dark text-xl font-bold shadow-lg group-hover:scale-105 transition-transform">
              ♞
            </div>
            <div className="hidden sm:block">
              <span className="text-white font-bold text-lg leading-none">Chess</span>
              <span className="text-chess-accent font-bold text-lg leading-none ml-1">Engine</span>
            </div>
          </NavLink>

          {/* Navigation */}
          <nav className="flex items-center gap-1">
            {NAV_ITEMS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'text-chess-accent bg-chess-accent/10'
                      : 'text-chess-light hover:text-white hover:bg-chess-panel'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {label}
                    {isActive && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-chess-accent" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Badge */}
          <div className="hidden sm:flex items-center gap-2 text-xs text-chess-muted">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            AI Ready
          </div>
        </div>
      </div>
    </header>
  )
}
