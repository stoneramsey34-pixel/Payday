import React, { useEffect, useState } from 'react'

const COLORS = [
  '#F59E0B', // amber
  '#FDBA74', // peach
  '#6EE7B7', // mint
  '#86EFAC', // light green
  '#FCD34D', // yellow
  '#F472B6', // pink
  '#818CF8', // indigo
  '#34D399', // emerald
]

const SHAPES = ['circle', 'square', 'rect']

function generatePieces(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    size: Math.floor(Math.random() * 10) + 6, // 6–15px
    delay: `${(Math.random() * 1.2).toFixed(2)}s`,
    duration: `${(Math.random() * 1.5 + 1.8).toFixed(2)}s`,
    shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
    rotation: Math.random() * 360,
  }))
}

export default function Confetti({ count = 50 }) {
  const [pieces] = useState(() => generatePieces(count))
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 3500)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <div className="confetti-container" aria-hidden="true">
      {pieces.map(piece => {
        const style = {
          left: piece.left,
          backgroundColor: piece.color,
          animationDelay: piece.delay,
          animationDuration: piece.duration,
          transform: `rotate(${piece.rotation}deg)`,
        }

        if (piece.shape === 'circle') {
          style.width = `${piece.size}px`
          style.height = `${piece.size}px`
          style.borderRadius = '50%'
        } else if (piece.shape === 'rect') {
          style.width = `${piece.size * 1.6}px`
          style.height = `${piece.size * 0.6}px`
          style.borderRadius = '2px'
        } else {
          style.width = `${piece.size}px`
          style.height = `${piece.size}px`
          style.borderRadius = '2px'
        }

        return <div key={piece.id} className="confetti-piece" style={style} />
      })}
    </div>
  )
}
