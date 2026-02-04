'use client'

import { cn } from '@/lib/utils'
import type { GameState } from '@/lib/poker/types'
import { PlayerSlot } from './player-slot'
import { PlayingCard } from './playing-card'

interface PokerTableProps {
  gameState: GameState
  showCurrentPlayerCards: boolean
}

export function PokerTable({ gameState, showCurrentPlayerCards }: PokerTableProps) {
  const { players, communityCards, pot, phase, currentPlayerIndex, winners } = gameState
  const isShowdown = phase === 'showdown' || phase === 'ended'

  return (
    <div className="relative w-full max-w-4xl aspect-[16/10] mx-auto">
      {/* Table */}
      <div className="absolute inset-8 md:inset-12 rounded-[50%] bg-poker-table border-[12px] md:border-[16px] border-poker-table-border shadow-2xl">
        {/* Inner felt pattern */}
        <div className="absolute inset-4 rounded-[50%] border-2 border-primary/20" />
        
        {/* Community cards */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-3">
          <div className="flex gap-2">
            {communityCards.map((card, i) => (
              <PlayingCard key={i} card={card} size="md" />
            ))}
            {/* Placeholder cards */}
            {Array.from({ length: 5 - communityCards.length }).map((_, i) => (
              <div
                key={`placeholder-${i}`}
                className="w-14 h-20 rounded-lg border-2 border-dashed border-primary/30"
              />
            ))}
          </div>
          
          {/* Pot */}
          <div className="bg-secondary/90 backdrop-blur-sm px-4 py-2 rounded-full border border-border">
            <span className="text-muted-foreground text-sm">팟: </span>
            <span className="text-accent font-bold text-lg">{pot.toLocaleString()}</span>
          </div>

          {/* Phase indicator */}
          <div className="text-xs text-muted-foreground uppercase tracking-wider">
            {phase === 'preflop' && '프리플롭'}
            {phase === 'flop' && '플롭'}
            {phase === 'turn' && '턴'}
            {phase === 'river' && '리버'}
            {phase === 'showdown' && '쇼다운'}
            {phase === 'ended' && '게임 종료'}
          </div>
        </div>
      </div>

      {/* Players */}
      {players.map((player, i) => (
        <PlayerSlot
          key={player.id}
          player={player}
          isCurrentPlayer={i === currentPlayerIndex && phase !== 'ended'}
          showCards={isShowdown || (i === currentPlayerIndex && showCurrentPlayerCards) || (phase === 'ended' && !player.folded)}
          isWinner={winners.includes(player.id)}
          position={i}
          totalPlayers={players.length}
        />
      ))}
    </div>
  )
}
