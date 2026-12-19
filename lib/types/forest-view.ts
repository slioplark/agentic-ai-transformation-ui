import type { ForestNode } from "@lib/api/forest-nodes"
import type { ForestProject } from "@lib/api/forest-projects"

export type ForestInterviewStatus = "pending" | "ongoing" | "completed"

export type ForestProjectBreadcrumb = {
  grove: string
  trunk?: string
  branch?: string
}

export type ForestBranch = {
  node: ForestNode
  projects: ForestProject[]
}

export type ForestTrunk = {
  node: ForestNode
  branches: ForestBranch[]
  projects: ForestProject[]
}

export type ForestGrove = {
  node: ForestNode
  trunks: ForestTrunk[]
  projects: ForestProject[]
  projectCount: number
  aggregateInterviewStatus: ForestInterviewStatus | null
}

export type ForestViewData = {
  insight: ForestNode
  groves: ForestGrove[]
  currentRankCounts: [number, number, number, number, number]
}
