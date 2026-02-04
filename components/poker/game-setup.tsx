'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface GameSetupProps {
  onStartGame: (playerCount: number, playerNames: string[]) => void
}

export function GameSetup({ onStartGame }: GameSetupProps) {
  const [playerCount, setPlayerCount] = useState(4)
  const [playerNames, setPlayerNames] = useState<string[]>(
    Array.from({ length: 8 }, (_, i) => `플레이어 ${i + 1}`)
  )

  const handlePlayerCountChange = (count: number) => {
    setPlayerCount(count)
  }

  const handleNameChange = (index: number, name: string) => {
    const newNames = [...playerNames]
    newNames[index] = name
    setPlayerNames(newNames)
  }

  const handleStart = () => {
    onStartGame(playerCount, playerNames.slice(0, playerCount))
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-lg bg-card/95 backdrop-blur-sm border-border">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-foreground">Texas Hold'em</CardTitle>
          <CardDescription className="text-muted-foreground">
            최대 8명까지 플레이 가능한 로컬 멀티플레이어 포커
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Player count selector */}
          <div className="space-y-3">
            <Label className="text-foreground">플레이어 수</Label>
            <div className="flex gap-2 flex-wrap">
              {[2, 3, 4, 5, 6, 7, 8].map((count) => (
                <Button
                  key={count}
                  variant={playerCount === count ? 'default' : 'outline'}
                  onClick={() => handlePlayerCountChange(count)}
                  className={playerCount === count ? 'bg-primary text-primary-foreground' : ''}
                >
                  {count}명
                </Button>
              ))}
            </div>
          </div>

          {/* Player names */}
          <div className="space-y-3">
            <Label className="text-foreground">플레이어 이름</Label>
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: playerCount }).map((_, i) => (
                <Input
                  key={i}
                  value={playerNames[i]}
                  onChange={(e) => handleNameChange(i, e.target.value)}
                  placeholder={`플레이어 ${i + 1}`}
                  className="bg-input border-border text-foreground"
                />
              ))}
            </div>
          </div>

          {/* Game info */}
          <div className="bg-secondary/50 rounded-lg p-4 space-y-2">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">시작 칩:</span> 1,000
            </p>
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">블라인드:</span> 10 / 20
            </p>
          </div>

          {/* Start button */}
          <Button
            onClick={handleStart}
            className="w-full h-14 text-xl font-bold bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            게임 시작
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
