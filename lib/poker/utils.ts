import type { Card, Suit, Rank, Player, GameState, HandRank } from './types'
import { HAND_RANKINGS } from './types'

const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades']
const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']

export function createDeck(): Card[] {
  const deck: Card[] = []
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank })
    }
  }
  return shuffleDeck(deck)
}

export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function getRankValue(rank: Rank): number {
  const values: Record<Rank, number> = {
    '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8,
    '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14
  }
  return values[rank]
}

export function evaluateHand(cards: Card[]): HandRank {
  const allCombinations = getCombinations(cards, 5)
  let bestHand: HandRank = { rank: 0, name: '', cards: [] }

  for (const combo of allCombinations) {
    const hand = evaluateFiveCards(combo)
    if (hand.rank > bestHand.rank) {
      bestHand = hand
    }
  }

  return bestHand
}

function getCombinations(cards: Card[], size: number): Card[][] {
  const result: Card[][] = []
  
  function combine(start: number, combo: Card[]) {
    if (combo.length === size) {
      result.push([...combo])
      return
    }
    for (let i = start; i < cards.length; i++) {
      combo.push(cards[i])
      combine(i + 1, combo)
      combo.pop()
    }
  }
  
  combine(0, [])
  return result
}

function evaluateFiveCards(cards: Card[]): HandRank {
  const sorted = [...cards].sort((a, b) => getRankValue(b.rank) - getRankValue(a.rank))
  const suits = cards.map(c => c.suit)
  const ranks = cards.map(c => getRankValue(c.rank)).sort((a, b) => b - a)
  
  const isFlush = suits.every(s => s === suits[0])
  const isStraight = checkStraight(ranks)
  const isLowStraight = ranks.includes(14) && ranks.includes(2) && ranks.includes(3) && ranks.includes(4) && ranks.includes(5)
  
  const rankCounts = getRankCounts(cards)
  const counts = Object.values(rankCounts).sort((a, b) => b - a)
  
  // Royal Flush
  if (isFlush && isStraight && ranks[0] === 14 && ranks[4] === 10) {
    return { ...HAND_RANKINGS.ROYAL_FLUSH, cards: sorted }
  }
  
  // Straight Flush
  if (isFlush && (isStraight || isLowStraight)) {
    return { ...HAND_RANKINGS.STRAIGHT_FLUSH, cards: sorted }
  }
  
  // Four of a Kind
  if (counts[0] === 4) {
    return { ...HAND_RANKINGS.FOUR_OF_A_KIND, cards: sorted }
  }
  
  // Full House
  if (counts[0] === 3 && counts[1] === 2) {
    return { ...HAND_RANKINGS.FULL_HOUSE, cards: sorted }
  }
  
  // Flush
  if (isFlush) {
    return { ...HAND_RANKINGS.FLUSH, cards: sorted }
  }
  
  // Straight
  if (isStraight || isLowStraight) {
    return { ...HAND_RANKINGS.STRAIGHT, cards: sorted }
  }
  
  // Three of a Kind
  if (counts[0] === 3) {
    return { ...HAND_RANKINGS.THREE_OF_A_KIND, cards: sorted }
  }
  
  // Two Pair
  if (counts[0] === 2 && counts[1] === 2) {
    return { ...HAND_RANKINGS.TWO_PAIR, cards: sorted }
  }
  
  // One Pair
  if (counts[0] === 2) {
    return { ...HAND_RANKINGS.ONE_PAIR, cards: sorted }
  }
  
  // High Card
  return { ...HAND_RANKINGS.HIGH_CARD, cards: sorted }
}

function checkStraight(ranks: number[]): boolean {
  const unique = [...new Set(ranks)].sort((a, b) => b - a)
  if (unique.length !== 5) return false
  return unique[0] - unique[4] === 4
}

function getRankCounts(cards: Card[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const card of cards) {
    counts[card.rank] = (counts[card.rank] || 0) + 1
  }
  return counts
}

export function determineWinners(players: Player[], communityCards: Card[]): { winners: number[], handName: string } {
  const activePlayers = players.filter(p => !p.folded)
  
  if (activePlayers.length === 1) {
    return { winners: [activePlayers[0].id], handName: '' }
  }
  
  let bestHand: HandRank | null = null
  let winners: number[] = []
  let handName = ''
  
  for (const player of activePlayers) {
    const allCards = [...player.cards, ...communityCards]
    const hand = evaluateHand(allCards)
    
    if (!bestHand || hand.rank > bestHand.rank) {
      bestHand = hand
      winners = [player.id]
      handName = hand.name
    } else if (hand.rank === bestHand.rank) {
      const comparison = compareHands(hand, bestHand)
      if (comparison > 0) {
        bestHand = hand
        winners = [player.id]
        handName = hand.name
      } else if (comparison === 0) {
        winners.push(player.id)
      }
    }
  }
  
  return { winners, handName }
}

function compareHands(hand1: HandRank, hand2: HandRank): number {
  const ranks1 = hand1.cards.map(c => getRankValue(c.rank)).sort((a, b) => b - a)
  const ranks2 = hand2.cards.map(c => getRankValue(c.rank)).sort((a, b) => b - a)
  
  for (let i = 0; i < ranks1.length; i++) {
    if (ranks1[i] > ranks2[i]) return 1
    if (ranks1[i] < ranks2[i]) return -1
  }
  
  return 0
}

export function createInitialPlayers(count: number, startingChips: number): Player[] {
  const players: Player[] = []
  for (let i = 0; i < count; i++) {
    players.push({
      id: i,
      name: `플레이어 ${i + 1}`,
      chips: startingChips,
      cards: [],
      bet: 0,
      folded: false,
      isAllIn: false,
      isDealer: i === 0,
      isSmallBlind: i === 1,
      isBigBlind: i === 2 % count,
      isActive: true,
    })
  }
  return players
}

export function getNextActivePlayerIndex(players: Player[], currentIndex: number): number {
  let nextIndex = (currentIndex + 1) % players.length
  let attempts = 0
  
  while (attempts < players.length) {
    const player = players[nextIndex]
    if (!player.folded && !player.isAllIn && player.chips > 0) {
      return nextIndex
    }
    nextIndex = (nextIndex + 1) % players.length
    attempts++
  }
  
  return -1
}

export function countActivePlayers(players: Player[]): number {
  return players.filter(p => !p.folded).length
}

export function countPlayersCanAct(players: Player[]): number {
  return players.filter(p => !p.folded && !p.isAllIn && p.chips > 0).length
}
