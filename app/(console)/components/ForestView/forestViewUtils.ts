import type { ForestNode } from "@lib/api/forest-nodes"
import type { ForestProject } from "@lib/api/forest-projects"
import type {
  ForestBranch,
  ForestGrove,
  ForestInterviewStatus,
  ForestProjectBreadcrumb,
  ForestTrunk,
  ForestViewData,
  NamedForestNode,
} from "@lib/types/forest-view"

export function getForestProjectBreadcrumb(
  project: ForestProject,
  grove: ForestGrove,
  trunk?: ForestTrunk,
  branch?: ForestBranch,
): ForestProjectBreadcrumb {
  const projectTrunk = trunk ?? grove.trunks.find((item) => item.node.node_id === project.forest_node_id)
  return {
    grove: grove.node.name,
    trunk: projectTrunk?.node.name ?? undefined,
    branch: branch?.node.name,
  }
}

const digitalRanks = ["R1", "R2", "R3", "R4", "R5"]

function requireNodeName(node: ForestNode): NamedForestNode {
  if (!node.name?.trim()) throw new Error(`${node.node_type} node ${node.node_id} must have a name`)
  return { ...node, name: node.name }
}

function getGroveInterviewStatus(branches: readonly ForestBranch[]): ForestInterviewStatus | null {
  if (branches.some((branch) => branch.node.interview_status === "ongoing")) return "ongoing"
  if (branches.length && branches.every((branch) => branch.node.interview_status === "completed")) return "completed"
  if (branches.some((branch) => branch.node.interview_status === "pending")) return "pending"
  return null
}

export function buildForestViews(nodes: readonly ForestNode[], projects: readonly ForestProject[]): ForestViewData[] {
  const children = new Map<string | null, ForestNode[]>()
  for (const node of nodes) {
    const siblings = children.get(node.parent_id) ?? []
    siblings.push(node)
    children.set(node.parent_id, siblings)
  }
  for (const siblings of children.values()) siblings.sort((a, b) => a.sort_order - b.sort_order)

  const projectsByNode = new Map<string, ForestProject[]>()
  for (const project of projects) {
    if (project.is_archived || !project.forest_node_id) continue
    const siblings = projectsByNode.get(project.forest_node_id) ?? []
    siblings.push(project)
    projectsByNode.set(project.forest_node_id, siblings)
  }
  for (const siblings of projectsByNode.values()) {
    siblings.sort((a, b) => (a.sort_order ?? Number.MAX_SAFE_INTEGER) - (b.sort_order ?? Number.MAX_SAFE_INTEGER))
  }

  return (children.get(null) ?? [])
    .filter((node) => node.node_type === "INSIGHT")
    .map((insight) => {
      const currentRankCounts: ForestViewData["currentRankCounts"] = [0, 0, 0, 0, 0]
      const getProjects = (nodeId: string): ForestProject[] => {
        const nodeProjects = projectsByNode.get(nodeId) ?? []
        for (const project of nodeProjects) {
          const rankIndex = digitalRanks.indexOf(project.current_digital_rank ?? "")
          if (rankIndex !== -1) currentRankCounts[rankIndex] += 1
        }
        return nodeProjects
      }

      const groves = (children.get(insight.node_id) ?? [])
        .filter((node) => node.node_type === "GROVE")
        .map((grove): ForestGrove => {
          const groveProjects = getProjects(grove.node_id)
          const trunks = (children.get(grove.node_id) ?? [])
            .filter((node) => node.node_type === "TRUNK")
            .map((trunk): ForestTrunk => ({
              node: trunk,
              projects: getProjects(trunk.node_id),
              branches: (children.get(trunk.node_id) ?? [])
                .filter((node) => node.node_type === "BRANCH")
                .map((branch) => ({ node: requireNodeName(branch), projects: getProjects(branch.node_id) })),
            }))
          const branches = trunks.flatMap((trunk) => trunk.branches)
          return {
            node: requireNodeName(grove),
            trunks,
            projects: groveProjects,
            projectCount:
              groveProjects.length +
              trunks.reduce(
                (count, trunk) =>
                  count + trunk.projects.length + trunk.branches.reduce((n, b) => n + b.projects.length, 0),
                0,
              ),
            aggregateInterviewStatus: getGroveInterviewStatus(branches),
          }
        })

      return { insight, groves, currentRankCounts }
    })
}
