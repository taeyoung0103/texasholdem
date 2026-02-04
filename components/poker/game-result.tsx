'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { GameState } from '@/lib/poker/types'

interface GameResultProps {
  gameState: GameState
  onNextRound: () => void
  onNewGame: () => void
}

export function GameResult({ gameState, onNextRound, onNewGame }: GameResultProps) {
  const { players, winners, winningHand, pot } = gameState
  const winnerPlayers = players.filter(p => winners.includes(p.id))
  const activePlayers = players.filter(p => p.chips > 0)
  const canContinue = activePlayers.length >= 2

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md bg-card border-border animate-in zoom-in-95 duration-300">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl font-bold text-accent">
            라운드 종료!
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Winner info */}
          <div className="bg-secondary/50 rounded-lg p-4 text-center">
            <p className="text-muted-foreground text-sm mb-2">승자</p>
            <p className="text-2xl font-bold text-foreground">
              {winnerPlayers.map(p => p.name).join(', ')}
            </p>
            {winningHand && (
              <p className="text-accent font-semibold mt-1">{winningHand}</p>
            )}
            <p className="text-muted-foreground mt-2">
              획득 칩: <span className="text-accent font-bold">{Math.floor(pot / winners.length).toLocaleString()}</span>
            </p>
          </div>

          {/* Player standings */}
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground font-medium">현재 순위</p>
            <div className="space-y-1">
              {[...players]
                .sort((a, b) => b.chips - a.chips)
                .map((player, i) => (
                  <div
                    key={player.id}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg ${
                      player.chips > 0 ? 'bg-secondary/30' : 'bg-destructive/10 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground text-sm w-4">{i + 1}.</span>
                      <span className={`font-medium ${winners.includes(player.id) ? 'text-accent' : 'text-foreground'}`}>
                        {player.name}
                      </span>
                    </div>
                    <span className={`font-bold ${player.chips > 0 ? 'text-accent' : 'text-destructive'}`}>
                      {player.chips.toLocaleString()}
                    </span>
                  </div>
                ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={onNewGame}
              className="flex-1 bg-transparent"
            >
              새 게임
            </Button>
            {canContinue && (
              <Button
                onClick={onNextRound}
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                다음 라운드
              </Button>
            )}
          </div>

          {!canContinue && (
            <p className="text-center text-muted-foreground text-sm">
              게임이 종료되었습니다. 새 게임을 시작해주세요.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
