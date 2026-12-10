export type RankBarData = {
  year: string
  ranks: Readonly<Record<string, number>>
}

const rankTargets = {
  2027: [
    { rank: "R1", count: 4 },
    { rank: "R2", count: 8 },
    { rank: "R3", count: 12 },
    { rank: "R4", count: 16 },
    { rank: "R5", count: 2 },
  ],
  2028: [
    { rank: "R1", count: 2 },
    { rank: "R2", count: 6 },
    { rank: "R3", count: 14 },
    { rank: "R4", count: 18 },
    { rank: "R5", count: 3 },
  ],
}

export const targetRankBars: readonly RankBarData[] = Object.entries(rankTargets).map(([year, rankCounts]) => ({
  year,
  ranks: Object.fromEntries(rankCounts.map(({ rank, count }) => [rank, count])),
}))
