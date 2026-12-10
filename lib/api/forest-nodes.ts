import { api } from "@lib/api/client"

export type ForestNode = {
  node_id: string
  parent_id: string | null
  node_type: string
  name: string | null
  dept: string | null
  interview_status: string | null
  digital_rank: string | null
  sort_order: number
  created_at: string
  updated_at: string
}

export type ForestNodeCreate = Pick<ForestNode, "node_type" | "sort_order"> &
  Partial<Pick<ForestNode, "parent_id" | "name" | "dept" | "interview_status" | "digital_rank">>

export type ForestNodeUpdate = Partial<ForestNodeCreate>

const path = "/api/forest/nodes"

export function getForestNodes(): Promise<ForestNode[]> {
  return api.get<ForestNode[]>(path)
}

export function getForestNode(nodeId: string): Promise<ForestNode> {
  return api.get<ForestNode>(`${path}/${encodeURIComponent(nodeId)}`)
}

export function createForestNode(payload: ForestNodeCreate): Promise<ForestNode> {
  return api.post<ForestNode>(path, payload)
}

export function updateForestNode(nodeId: string, payload: ForestNodeUpdate): Promise<ForestNode> {
  return api.patch<ForestNode>(`${path}/${encodeURIComponent(nodeId)}`, payload)
}

export function deleteForestNode(nodeId: string): Promise<void> {
  return api.delete<void>(`${path}/${encodeURIComponent(nodeId)}`)
}
