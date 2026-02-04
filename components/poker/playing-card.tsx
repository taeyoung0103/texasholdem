'use client'

import { cn } from '@/lib/utils'
import type { Card } from '@/lib/poker/types'

interface PlayingCardProps {
  card?: Card
  hidden?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const suitSymbols = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
}

const suitColors = {
  hearts: 'text-red-600',
  diamonds: 'text-red-600',
  clubs: 'text-gray-900',
  spades: 'text-gray-900',
}

const sizes = {
  sm: 'w-10 h-14 text-xs',
  md: 'w-14 h-20 text-sm',
  lg: 'w-20 h-28 text-lg',
}

export function PlayingCard({ card, hidden = false, size = 'md', className }: PlayingCardProps) {
  if (hidden || !card) {
    return (
      <div
        className={cn(
          'rounded-lg bg-gradient-to-br from-blue-800 to-blue-950 border-2 border-blue-700 shadow-lg flex items-center justify-center',
          sizes[size],
          className
        )}
      >
        <div className="w-[70%] h-[70%] rounded border border-blue-600 flex items-center justify-center">
          <span className="text-blue-400 font-bold">♠♥</span>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'rounded-lg bg-white border border-gray-200 shadow-lg flex flex-col justify-between p-1.5 transition-transform hover:scale-105',
        sizes[size],
        className
      )}
    >
      <div className={cn('flex flex-col items-start leading-none', suitColors[card.suit])}>
        <span className="font-bold">{card.rank}</span>
        <span>{suitSymbols[card.suit]}</span>
      </div>
      <div className={cn('text-2xl self-center', suitColors[card.suit], size === 'sm' && 'text-lg', size === 'lg' && 'text-4xl')}>
        {suitSymbols[card.suit]}
      </div>
      <div className={cn('flex flex-col items-end leading-none rotate-180', suitColors[card.suit])}>
        <span className="font-bold">{card.rank}</span>
        <span>{suitSymbols[card.suit]}</span>
      </div>
    </div>
  )
}
