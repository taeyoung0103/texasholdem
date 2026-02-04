export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades'
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A'

export interface Card {
  suit: Suit
  rank: Rank
}

export interface Player {
  id: number
  name: string
  chips: number
  cards: Card[]
  bet: number
  folded: boolean
  isAllIn: boolean
  isDealer: boolean
  isSmallBlind: boolean
  isBigBlind: boolean
  isActive: boolean
}

export type GamePhase = 'setup' | 'preflop' | 'flop' | 'turn' | 'river' | 'showdown' | 'ended'

export type PlayerAction = 'fold' | 'check' | 'call' | 'raise' | 'allIn'

export interface GameState {
  players: Player[]
  communityCards: Card[]
  pot: number
  currentBet: number
  currentPlayerIndex: number
  dealerIndex: number
  phase: GamePhase
  deck: Card[]
  smallBlind: number
  bigBlind: number
  minRaise: number
  winners: number[]
  winningHand: string
}

export interface HandRank {
  rank: number
  name: string
  cards: Card[]
}

export const HAND_RANKINGS = {
  ROYAL_FLUSH: { rank: 10, name: '로얄 플러시' },
  STRAIGHT_FLUSH: { rank: 9, name: '스트레이트 플러시' },
  FOUR_OF_A_KIND: { rank: 8, name: '포카드' },
  FULL_HOUSE: { rank: 7, name: '풀 하우스' },
  FLUSH: { rank: 6, name: '플러시' },
  STRAIGHT: { rank: 5, name: '스트레이트' },
  THREE_OF_A_KIND: { rank: 4, name: '트리플' },
  TWO_PAIR: { rank: 3, name: '투 페어' },
  ONE_PAIR: { rank: 2, name: '원 페어' },
  HIGH_CARD: { rank: 1, name: '하이 카드' },
} as const
