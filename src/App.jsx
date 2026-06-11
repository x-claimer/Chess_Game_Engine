import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Play from './pages/Play'
import Openings from './pages/Openings'
import About from './pages/About'

export default function App() {
  return (
    <div className="min-h-screen bg-chess-dark flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Play />} />
          <Route path="/play" element={<Play />} />
          <Route path="/openings" element={<Openings />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </main>
    </div>
  )
}
