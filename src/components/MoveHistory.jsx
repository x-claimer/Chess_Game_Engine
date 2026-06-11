import React, { useEffect, useRef } from 'react'

export default function MoveHistory({ moves }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [moves])

  // Pair moves into [white, black] tuples
  const pairs = []
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push([moves[i], moves[i + 1]])
  }

  return (
    <div className="panel flex flex-col h-full min-h-0">
      <h3 className="text-sm font-semibold text-chess-light uppercase tracking-wider mb-3 shrink-0">
        Move History
      </h3>

      <div className="flex-1 overflow-y-auto min-h-0 space-y-0.5 pr-1">
        {pairs.length === 0 ? (
          <p className="text-chess-muted text-sm text-center py-8">No moves yet</p>
        ) : (
          pairs.map((pair, idx) => (
            <div
              key={idx}
              className={`flex items-center text-sm rounded ${
                idx === pairs.length - 1 ? 'move-new' : ''
              }`}
            >
              <span className="w-8 text-chess-muted text-xs shrink-0">{idx + 1}.</span>
              <span className="flex-1 text-white font-mono py-0.5 px-1.5 rounded hover:bg-chess-border/50 cursor-default">
                {pair[0]}
              </span>
              {pair[1] && (
                <span className="flex-1 text-chess-light font-mono py-0.5 px-1.5 rounded hover:bg-chess-border/50 cursor-default">
                  {pair[1]}
                </span>
              )}
              {!pair[1] && <span className="flex-1" />}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {moves.length > 0 && (
        <div className="mt-2 pt-2 border-t border-chess-border shrink-0">
          <p className="text-xs text-chess-muted text-center">
            {moves.length} half-move{moves.length !== 1 ? 's' : ''}
          </p>
        </div>
      )}
    </div>
  )
}
