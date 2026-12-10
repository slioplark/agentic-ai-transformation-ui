export type RankCounts = Readonly<Record<string, number>>

const detailedRankColors = ["#a5c6da", "#78a9cc", "#3d7eae", "#1e568e", "#10253b"]
const compactRankColors = ["#c4dbea", "#8fb9d8", "#4f8fbf", "#2464a0", "#132c47"]
const rankCollator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" })

function rankNumber(label: string) {
  const match = label.match(/\d+/)
  return match ? Number(match[0]) : null
}

function rankColor(label: string, colors: readonly string[]) {
  const level = rankNumber(label)
  if (level && level <= colors.length) return colors[level - 1]

  let hash = 0
  for (const character of label) hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  return `hsl(${hash % 360} 44% 38%)`
}

export function rankColorForLabel(label: string) {
  return rankColor(label, detailedRankColors)
}

export function compactRankColorForLabel(label: string) {
  return rankColor(label, compactRankColors)
}

export function rankBarSegments(ranks: RankCounts | undefined) {
  return Object.entries(ranks ?? {})
    .filter(([, count]) => Number.isFinite(count) && count >= 0)
    .sort(([left], [right]) => rankCollator.compare(left, right))
}
