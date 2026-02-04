'use client'

import { cn } from '@/lib/utils'
import type { Player } from '@/lib/poker/types'
import { PlayingCard } from './playing-card'

interface PlayerSlotProps {
  player: Player
  isCurrentPlayer: boolean
  showCards: boolean
  isWinner: boolean
  position: number
  totalPlayers: number
}

export function PlayerSlot({ player, isCurrentPlayer, showCards, isWinner, position, totalPlayers }: PlayerSlotProps) {
  const getPositionClasses = () => {
    // Calculate position around the table based on player index
    const positions: Record<number, Record<number, string>> = {
      2: {
        0: 'bottom-4 left-1/2 -translate-x-1/2',
        1: 'top-4 left-1/2 -translate-x-1/2',
      },
      3: {
        0: 'bottom-4 left-1/2 -translate-x-1/2',
        1: 'top-1/3 left-4',
        2: 'top-1/3 right-4',
      },
      4: {
        0: 'bottom-4 left-1/2 -translate-x-1/2',
        1: 'top-1/2 left-4 -translate-y-1/2',
        2: 'top-4 left-1/2 -translate-x-1/2',
        3: 'top-1/2 right-4 -translate-y-1/2',
      },
      5: {
        0: 'bottom-4 left-1/2 -translate-x-1/2',
        1: 'bottom-1/4 left-4',
        2: 'top-4 left-1/4',
        3: 'top-4 right-1/4',
        4: 'bottom-1/4 right-4',
      },
      6: {
        0: 'bottom-4 left-1/2 -translate-x-1/2',
        1: 'bottom-1/4 left-4',
        2: 'top-1/4 left-4',
        3: 'top-4 left-1/2 -translate-x-1/2',
        4: 'top-1/4 right-4',
        5: 'bottom-1/4 right-4',
      },
      7: {
        0: 'bottom-4 left-1/2 -translate-x-1/2',
        1: 'bottom-1/4 left-4',
        2: 'top-1/3 left-4',
        3: 'top-4 left-1/3',
        4: 'top-4 right-1/3',
        5: 'top-1/3 right-4',
        6: 'bottom-1/4 right-4',
      },
      8: {
        0: 'bottom-4 left-1/2 -translate-x-1/2',
        1: 'bottom-1/4 left-4',
        2: 'top-1/2 left-4 -translate-y-1/2',
        3: 'top-4 left-1/4',
        4: 'top-4 left-1/2 -translate-x-1/2',
        5: 'top-4 right-1/4',
        6: 'top-1/2 right-4 -translate-y-1/2',
        7: 'bottom-1/4 right-4',
      },
    }
    return positions[totalPlayers]?.[position] || 'bottom-4 left-1/2 -translate-x-1/2'
  }

  return (
    <div className={cn('absolute', getPositionClasses())}>
      <div
        className={cn(
          'flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-300',
          isCurrentPlayer && !player.folded && 'ring-2 ring-accent ring-offset-2 ring-offset-poker-table',
          isWinner && 'ring-2 ring-yellow-400 ring-offset-2 ring-offset-poker-table bg-yellow-400/20',
          player.folded && 'opacity-50'
        )}
      >
        {/* Cards */}
        <div className="flex gap-1">
          {player.cards.map((card, i) => (
            <PlayingCard
              key={i}
              card={card}
              hidden={!showCards && !isWinner}
              size="sm"
            />
          ))}
        </div>

        {/* Player info */}
        <div className={cn(
          'px-3 py-1.5 rounded-lg min-w-[100px] text-center',
          'bg-secondary/80 backdrop-blur-sm border border-border'
        )}>
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <span className="font-semibold text-sm text-foreground truncate max-w-[80px]">
              {player.name}
            </span>
            {player.isDealer && (
              <span className="px-1.5 py-0.5 text-[10px] bg-white text-black rounded-full font-bold">D</span>
            )}
            {player.isSmallBlind && (
              <span className="px-1.5 py-0.5 text-[10px] bg-blue-500 text-white rounded-full font-bold">SB</span>
            )}
            {player.isBigBlind && (
              <span className="px-1.5 py-0.5 text-[10px] bg-orange-500 text-white rounded-full font-bold">BB</span>
            )}
          </div>
          <div className="flex items-center justify-center gap-1">
            <span className="text-accent font-bold">{player.chips.toLocaleString()}</span>
            <span className="text-muted-foreground text-xs">칩</span>
          </div>
          {player.bet > 0 && (
            <div className="text-xs text-muted-foreground mt-0.5">
              베팅: {player.bet.toLocaleString()}
            </div>
          )}
          {player.folded && (
            <div className="text-xs text-destructive font-medium mt-0.5">폴드</div>
          )}
          {player.isAllIn && !player.folded && (
            <div className="text-xs text-accent font-bold mt-0.5">올인!</div>
          )}
        </div>
      </div>
    </div>
  )
}
