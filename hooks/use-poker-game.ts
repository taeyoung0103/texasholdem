'use client'

import { useState, useCallback } from 'react'
import type { GameState, GamePhase } from '@/lib/poker/types'
import {
  createDeck,
  createInitialPlayers,
  getNextActivePlayerIndex,
  countActivePlayers,
  countPlayersCanAct,
  determineWinners,
} from '@/lib/poker/utils'

const SMALL_BLIND = 10
const BIG_BLIND = 20
const STARTING_CHIPS = 1000

interface ExtendedGameState extends GameState {
  lastAggressorIndex: number
  actedThisRound: Set<number>
}

export function usePokerGame() {
  const [gameState, setGameState] = useState<ExtendedGameState>({
    players: [],
    communityCards: [],
    pot: 0,
    currentBet: 0,
    currentPlayerIndex: 0,
    dealerIndex: 0,
    phase: 'setup',
    deck: [],
    smallBlind: SMALL_BLIND,
    bigBlind: BIG_BLIND,
    minRaise: BIG_BLIND,
    winners: [],
    winningHand: '',
    lastAggressorIndex: -1,
    actedThisRound: new Set(),
  })

  const advancePhase = useCallback((state: ExtendedGameState): ExtendedGameState => {
    const activePlayers = state.players.filter(p => !p.folded)
    
    // Reset bets for new round
    const newPlayers = state.players.map(p => ({ ...p, bet: 0 }))
    let newPhase = state.phase as GamePhase
    let newCommunityCards = [...state.communityCards]
    let newDeck = [...state.deck]

    // Advance to next phase
    if (state.phase === 'preflop') {
      newCommunityCards = [newDeck.pop()!, newDeck.pop()!, newDeck.pop()!]
      newPhase = 'flop'
    } else if (state.phase === 'flop') {
      newCommunityCards.push(newDeck.pop()!)
      newPhase = 'turn'
    } else if (state.phase === 'turn') {
      newCommunityCards.push(newDeck.pop()!)
      newPhase = 'river'
    } else if (state.phase === 'river') {
      newPhase = 'showdown'
    }

    // Check if we should go to showdown
    if (newPhase === 'showdown' || activePlayers.length === 1) {
      const { winners, handName } = determineWinners(newPlayers, newCommunityCards)
      const prize = Math.floor(state.pot / winners.length)
      
      newPlayers.forEach(p => {
        if (winners.includes(p.id)) {
          p.chips += prize
        }
      })
      
      return {
        ...state,
        players: newPlayers,
        communityCards: newCommunityCards,
        deck: newDeck,
        phase: 'ended',
        currentBet: 0,
        winners,
        winningHand: handName,
        lastAggressorIndex: -1,
        actedThisRound: new Set(),
      }
    }

    // Find first active player after dealer for new betting round
    const nextIndex = getNextActivePlayerIndex(newPlayers, state.dealerIndex)

    return {
      ...state,
      players: newPlayers,
      communityCards: newCommunityCards,
      deck: newDeck,
      phase: newPhase,
      currentBet: 0,
      currentPlayerIndex: nextIndex >= 0 ? nextIndex : 0,
      lastAggressorIndex: -1,
      actedThisRound: new Set(),
    }
  }, [])

  const runOutBoard = useCallback((state: ExtendedGameState): ExtendedGameState => {
    let newState = { ...state }
    let newCommunityCards = [...state.communityCards]
    let newDeck = [...state.deck]

    // Deal remaining community cards
    while (newCommunityCards.length < 5) {
      newCommunityCards.push(newDeck.pop()!)
    }

    const newPlayers = state.players.map(p => ({ ...p, bet: 0 }))
    const { winners, handName } = determineWinners(newPlayers, newCommunityCards)
    const prize = Math.floor(state.pot / winners.length)
    
    newPlayers.forEach(p => {
      if (winners.includes(p.id)) {
        p.chips += prize
      }
    })

    return {
      ...state,
      players: newPlayers,
      communityCards: newCommunityCards,
      deck: newDeck,
      phase: 'ended',
      currentBet: 0,
      winners,
      winningHand: handName,
      lastAggressorIndex: -1,
      actedThisRound: new Set(),
    }
  }, [])

  const processAction = useCallback((newState: ExtendedGameState): ExtendedGameState => {
    const activePlayers = newState.players.filter(p => !p.folded)
    const playersCanAct = countPlayersCanAct(newState.players)
    
    // Only one player left - they win
    if (activePlayers.length === 1) {
      const winningPlayer = newState.players.find(p => !p.folded)!
      const newPlayers = [...newState.players]
      newPlayers[winningPlayer.id].chips += newState.pot
      
      return {
        ...newState,
        players: newPlayers,
        phase: 'ended',
        winners: [winningPlayer.id],
        winningHand: '',
      }
    }

    // Everyone is all-in or only one player can act
    if (playersCanAct <= 1 && activePlayers.length > 1) {
      // Check if betting is complete (everyone matched)
      const allMatched = activePlayers.every(
        p => p.bet === newState.currentBet || p.isAllIn
      )
      
      if (allMatched) {
        return runOutBoard(newState)
      }
    }

    // Check if betting round is complete
    const allMatched = activePlayers.every(
      p => p.bet === newState.currentBet || p.isAllIn
    )
    
    // Betting round ends when:
    // 1. Everyone has matched the current bet (or is all-in)
    // 2. AND everyone who can act has acted at least once
    // 3. AND we've come back to the last aggressor (or everyone checked around)
    
    const everyoneActed = activePlayers.every(p => 
      newState.actedThisRound.has(p.id) || p.isAllIn
    )
    
    const shouldAdvance = allMatched && everyoneActed && playersCanAct > 0

    if (shouldAdvance) {
      return advancePhase(newState)
    }

    // Find next player
    const nextIndex = getNextActivePlayerIndex(newState.players, newState.currentPlayerIndex)
    
    if (nextIndex === -1) {
      // No one can act, advance phase
      return advancePhase(newState)
    }

    return {
      ...newState,
      currentPlayerIndex: nextIndex,
    }
  }, [advancePhase, runOutBoard])

  const startGame = useCallback((playerCount: number, playerNames?: string[]) => {
    const deck = createDeck()
    const players = createInitialPlayers(playerCount, STARTING_CHIPS)
    
    if (playerNames) {
      players.forEach((p, i) => {
        if (playerNames[i]) p.name = playerNames[i]
      })
    }

    // Deal cards
    const dealtDeck = [...deck]
    players.forEach(player => {
      player.cards = [dealtDeck.pop()!, dealtDeck.pop()!]
    })

    // Post blinds
    const sbIndex = 1 % playerCount
    const bbIndex = 2 % playerCount
    
    players[sbIndex].chips -= SMALL_BLIND
    players[sbIndex].bet = SMALL_BLIND
    players[sbIndex].isSmallBlind = true
    
    players[bbIndex].chips -= BIG_BLIND
    players[bbIndex].bet = BIG_BLIND
    players[bbIndex].isBigBlind = true

    const startingPlayer = (bbIndex + 1) % playerCount

    setGameState({
      players,
      communityCards: [],
      pot: SMALL_BLIND + BIG_BLIND,
      currentBet: BIG_BLIND,
      currentPlayerIndex: startingPlayer,
      dealerIndex: 0,
      phase: 'preflop',
      deck: dealtDeck,
      smallBlind: SMALL_BLIND,
      bigBlind: BIG_BLIND,
      minRaise: BIG_BLIND,
      winners: [],
      winningHand: '',
      lastAggressorIndex: bbIndex, // BB counts as aggressor preflop
      actedThisRound: new Set(),
    })
  }, [])

  const fold = useCallback(() => {
    setGameState(prev => {
      const newPlayers = [...prev.players]
      const currentIdx = prev.currentPlayerIndex
      newPlayers[currentIdx] = {
        ...newPlayers[currentIdx],
        folded: true,
      }

      const newActed = new Set(prev.actedThisRound)
      newActed.add(newPlayers[currentIdx].id)

      return processAction({
        ...prev,
        players: newPlayers,
        actedThisRound: newActed,
      })
    })
  }, [processAction])

  const call = useCallback(() => {
    setGameState(prev => {
      const newPlayers = [...prev.players]
      const currentIdx = prev.currentPlayerIndex
      const player = newPlayers[currentIdx]
      const callAmount = Math.min(prev.currentBet - player.bet, player.chips)
      
      player.chips -= callAmount
      player.bet += callAmount
      if (player.chips === 0) player.isAllIn = true

      const newActed = new Set(prev.actedThisRound)
      newActed.add(player.id)

      return processAction({
        ...prev,
        players: newPlayers,
        pot: prev.pot + callAmount,
        actedThisRound: newActed,
      })
    })
  }, [processAction])

  const check = useCallback(() => {
    setGameState(prev => {
      const newActed = new Set(prev.actedThisRound)
      newActed.add(prev.players[prev.currentPlayerIndex].id)

      return processAction({
        ...prev,
        actedThisRound: newActed,
      })
    })
  }, [processAction])

  const raise = useCallback((amount: number) => {
    setGameState(prev => {
      const newPlayers = [...prev.players]
      const currentIdx = prev.currentPlayerIndex
      const player = newPlayers[currentIdx]
      const totalBet = amount
      const raiseAmount = totalBet - player.bet
      
      player.chips -= raiseAmount
      player.bet = totalBet
      if (player.chips === 0) player.isAllIn = true

      // Reset acted players since there's a new bet to respond to
      const newActed = new Set<number>()
      newActed.add(player.id)

      return processAction({
        ...prev,
        players: newPlayers,
        pot: prev.pot + raiseAmount,
        currentBet: totalBet,
        minRaise: totalBet - prev.currentBet + prev.bigBlind,
        lastAggressorIndex: currentIdx,
        actedThisRound: newActed,
      })
    })
  }, [processAction])

  const allIn = useCallback(() => {
    setGameState(prev => {
      const newPlayers = [...prev.players]
      const currentIdx = prev.currentPlayerIndex
      const player = newPlayers[currentIdx]
      const allInAmount = player.chips
      const totalBet = player.bet + allInAmount
      
      player.chips = 0
      player.bet = totalBet
      player.isAllIn = true

      const isRaise = totalBet > prev.currentBet
      let newActed: Set<number>
      
      if (isRaise) {
        // Reset acted players since there's a new bet
        newActed = new Set<number>()
        newActed.add(player.id)
      } else {
        newActed = new Set(prev.actedThisRound)
        newActed.add(player.id)
      }

      return processAction({
        ...prev,
        players: newPlayers,
        pot: prev.pot + allInAmount,
        currentBet: Math.max(prev.currentBet, totalBet),
        lastAggressorIndex: isRaise ? currentIdx : prev.lastAggressorIndex,
        actedThisRound: newActed,
      })
    })
  }, [processAction])

  const nextRound = useCallback(() => {
    setGameState(prev => {
      // Keep only players with chips
      const activePlayers = prev.players.filter(p => p.chips > 0)
      
      if (activePlayers.length < 2) {
        return { ...prev, phase: 'ended' as GamePhase }
      }

      const newDealerIndex = (prev.dealerIndex + 1) % activePlayers.length
      const deck = createDeck()
      
      const newPlayers = activePlayers.map((p, i) => ({
        ...p,
        id: i, // Reassign IDs
        cards: [deck.pop()!, deck.pop()!],
        bet: 0,
        folded: false,
        isAllIn: false,
        isDealer: i === newDealerIndex,
        isSmallBlind: i === (newDealerIndex + 1) % activePlayers.length,
        isBigBlind: i === (newDealerIndex + 2) % activePlayers.length,
      }))

      // Post blinds
      const sbIndex = (newDealerIndex + 1) % newPlayers.length
      const bbIndex = (newDealerIndex + 2) % newPlayers.length
      
      const sbAmount = Math.min(SMALL_BLIND, newPlayers[sbIndex].chips)
      const bbAmount = Math.min(BIG_BLIND, newPlayers[bbIndex].chips)
      
      newPlayers[sbIndex].chips -= sbAmount
      newPlayers[sbIndex].bet = sbAmount
      if (newPlayers[sbIndex].chips === 0) newPlayers[sbIndex].isAllIn = true
      
      newPlayers[bbIndex].chips -= bbAmount
      newPlayers[bbIndex].bet = bbAmount
      if (newPlayers[bbIndex].chips === 0) newPlayers[bbIndex].isAllIn = true

      const startingPlayer = (bbIndex + 1) % newPlayers.length

      return {
        players: newPlayers,
        communityCards: [],
        pot: sbAmount + bbAmount,
        currentBet: BIG_BLIND,
        currentPlayerIndex: startingPlayer,
        dealerIndex: newDealerIndex,
        phase: 'preflop' as GamePhase,
        deck,
        smallBlind: SMALL_BLIND,
        bigBlind: BIG_BLIND,
        minRaise: BIG_BLIND,
        winners: [],
        winningHand: '',
        lastAggressorIndex: bbIndex,
        actedThisRound: new Set(),
      }
    })
  }, [])

  const resetGame = useCallback(() => {
    setGameState({
      players: [],
      communityCards: [],
      pot: 0,
      currentBet: 0,
      currentPlayerIndex: 0,
      dealerIndex: 0,
      phase: 'setup',
      deck: [],
      smallBlind: SMALL_BLIND,
      bigBlind: BIG_BLIND,
      minRaise: BIG_BLIND,
      winners: [],
      winningHand: '',
      lastAggressorIndex: -1,
      actedThisRound: new Set(),
    })
  }, [])

  const canCheck = gameState.players[gameState.currentPlayerIndex]?.bet === gameState.currentBet
  const canCall = !canCheck && gameState.currentBet > 0
  const minRaiseAmount = gameState.currentBet + gameState.minRaise

  return {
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
  }
}
