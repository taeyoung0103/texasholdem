'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import type { GameState } from '@/lib/poker/types'

interface BettingControlsProps {
  gameState: GameState
  onFold: () => void
  onCall: () => void
  onCheck: () => void
  onRaise: (amount: number) => void
  onAllIn: () => void
  canCheck: boolean
  canCall: boolean
  minRaiseAmount: number
}

export function BettingControls({
  gameState,
  onFold,
  onCall,
  onCheck,
  onRaise,
  onAllIn,
  canCheck,
  canCall,
  minRaiseAmount,
}: BettingControlsProps) {
  const currentPlayer = gameState.players[gameState.currentPlayerIndex]
  const maxRaise = currentPlayer.chips + currentPlayer.bet
  const [raiseAmount, setRaiseAmount] = useState(minRaiseAmount)

  const callAmount = gameState.currentBet - currentPlayer.bet

  const handleRaise = () => {
    onRaise(raiseAmount)
    setRaiseAmount(minRaiseAmount)
  }

  const presetRaises = [
    { label: '1/2 팟', amount: Math.floor(gameState.pot / 2) + gameState.currentBet },
    { label: '팟', amount: gameState.pot + gameState.currentBet },
    { label: '2x 팟', amount: gameState.pot * 2 + gameState.currentBet },
  ].filter(p => p.amount >= minRaiseAmount && p.amount <= maxRaise)

  return (
    <div className="w-full max-w-2xl mx-auto bg-card/95 backdrop-blur-sm rounded-xl border border-border p-4 md:p-6">
      {/* Current player info */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
        <div>
          <p className="text-muted-foreground text-sm">현재 차례</p>
          <p className="text-xl font-bold text-foreground">{currentPlayer.name}</p>
        </div>
        <div className="text-right">
          <p className="text-muted-foreground text-sm">보유 칩</p>
          <p className="text-xl font-bold text-accent">{currentPlayer.chips.toLocaleString()}</p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <Button
          variant="destructive"
          onClick={onFold}
          className="h-12 text-lg font-semibold"
        >
          폴드
        </Button>

        {canCheck ? (
          <Button
            variant="secondary"
            onClick={onCheck}
            className="h-12 text-lg font-semibold"
          >
            체크
          </Button>
        ) : (
          <Button
            variant="secondary"
            onClick={onCall}
            disabled={currentPlayer.chips === 0}
            className="h-12 text-lg font-semibold"
          >
            콜 ({Math.min(callAmount, currentPlayer.chips).toLocaleString()})
          </Button>
        )}

        <Button
          variant="default"
          onClick={handleRaise}
          disabled={currentPlayer.chips <= callAmount || maxRaise < minRaiseAmount}
          className="h-12 text-lg font-semibold bg-primary hover:bg-primary/90"
        >
          레이즈
        </Button>

        <Button
          variant="outline"
          onClick={onAllIn}
          disabled={currentPlayer.chips === 0}
          className="h-12 text-lg font-semibold border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
        >
          올인 ({currentPlayer.chips.toLocaleString()})
        </Button>
      </div>

      {/* Raise slider */}
      {currentPlayer.chips > callAmount && maxRaise >= minRaiseAmount && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">레이즈 금액</span>
            <span className="text-foreground font-bold text-lg">{raiseAmount.toLocaleString()}</span>
          </div>
          
          <Slider
            value={[raiseAmount]}
            onValueChange={([value]) => setRaiseAmount(value)}
            min={minRaiseAmount}
            max={maxRaise}
            step={gameState.bigBlind}
            className="w-full"
          />

          <div className="flex gap-2 flex-wrap">
            {presetRaises.map((preset) => (
              <Button
                key={preset.label}
                variant="outline"
                size="sm"
                onClick={() => setRaiseAmount(preset.amount)}
                className="text-xs"
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
