'use client'

import { useState } from 'react'
import { usePokerGame } from '@/hooks/use-poker-game'
import { GameSetup } from '@/components/poker/game-setup'
import { PokerTable } from '@/components/poker/poker-table'
import { BettingControls } from '@/components/poker/betting-controls'
import { GameResult } from '@/components/poker/game-result'
import { Button } from '@/components/ui/button'

export default function PokerGame() {
  const {
    gameState,
    startGame,
    fold,
    call,
    check,
    raise,
    allIn,
    nextRound,
    resetGame,
    canCheck,
    canCall,
    minRaiseAmount,
  } = usePokerGame()

  const [showCurrentPlayerCards, setShowCurrentPlayerCards] = useState(false)

  const handleStartGame = (playerCount: number, playerNames: string[]) => {
    startGame(playerCount, playerNames)
  }

  const handleRevealCards = () => {
    setShowCurrentPlayerCards(!showCurrentPlayerCards)
  }

  const handleAction = (action: () => void) => {
    action()
    setShowCurrentPlayerCards(false)
  }

  if (gameState.phase === 'setup') {
    return <GameSetup onStartGame={handleStartGame} />
  }

  const isGameActive = gameState.phase !== 'ended'
  const currentPlayer = gameState.players[gameState.currentPlayerIndex]

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/50 backdrop-blur-sm">
        <h1 className="text-xl font-bold text-foreground">Texas Hold'em</h1>
        <Button variant="ghost" onClick={resetGame} className="text-muted-foreground hover:text-foreground">
          새 게임
        </Button>
      </header>

      {/* Main game area */}
      <main className="flex-1 flex flex-col p-4 gap-4 overflow-hidden">
        {/* Poker table */}
        <div className="flex-1 flex items-center justify-center">
          <PokerTable
            gameState={gameState}
            showCurrentPlayerCards={showCurrentPlayerCards}
          />
        </div>

        {/* Current player turn indicator & card reveal */}
        {isGameActive && currentPlayer && !currentPlayer.folded && (
          <div className="flex flex-col items-center gap-3">
            <p className="text-muted-foreground text-sm">
              <span className="text-foreground font-semibold">{currentPlayer.name}</span>의 차례입니다
            </p>
            <Button
              variant="secondary"
              onClick={handleRevealCards}
              className="min-w-[160px]"
            >
              {showCurrentPlayerCards ? '카드 숨기기' : '내 카드 보기'}
            </Button>
          </div>
        )}

        {/* Betting controls */}
        {isGameActive && currentPlayer && !currentPlayer.folded && (
          <BettingControls
            gameState={gameState}
            onFold={() => handleAction(fold)}
            onCall={() => handleAction(call)}
            onCheck={() => handleAction(check)}
            onRaise={(amount) => handleAction(() => raise(amount))}
            onAllIn={() => handleAction(allIn)}
            canCheck={canCheck}
            canCall={canCall}
            minRaiseAmount={minRaiseAmount}
          />
        )}
      </main>

      {/* Game result modal */}
      {gameState.phase === 'ended' && (
        <GameResult
          gameState={gameState}
          onNextRound={nextRound}
          onNewGame={resetGame}
        />
      )}
    </div>
  )
}
