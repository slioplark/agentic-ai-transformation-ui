import { api } from "@lib/api/client"

export type ForestDigitalStage = {
  stage_id: number
  project_id: string
  year: number
  quarter: number
  digital_stage: string
  created_at: string
  updated_at: string
}

export type ForestProject = {
  project_id: string
  forest_node_id: string | null
  name: string
  project_level: string | null
  project_type: string | null
  digital_stage: string | null
  status: string | null
  progress: number | null
  current_digital_rank: string | null
  target_digital_rank: string | null
  background: string | null
  objective: string | null
  scope: string | null
  note: string | null
  target_date: string | null
  project_manager: string | null
  development_team: string | null
  development_lead: string | null
  execution_team: string | null
  execution_lead: string | null
  sort_order: number | null
  is_archived: number
  created_at: string
  created_by: string | null
  updated_at: string
  updated_by: string | null
  digital_stages: ForestDigitalStage[]
}

export type ForestStageCreate = Pick<ForestDigitalStage, "year" | "quarter" | "digital_stage">

export type ForestStageUpdate = ForestStageCreate & { stage_id?: number | null }

type ForestProjectFields = Partial<
  Pick<
    ForestProject,
    | "forest_node_id"
    | "project_level"
    | "project_type"
    | "digital_stage"
    | "status"
    | "progress"
    | "current_digital_rank"
    | "target_digital_rank"
    | "background"
    | "objective"
    | "scope"
    | "note"
    | "target_date"
    | "project_manager"
    | "development_team"
    | "development_lead"
    | "execution_team"
    | "execution_lead"
    | "sort_order"
    | "is_archived"
    | "updated_by"
  >
>

export type ForestProjectCreate = ForestProjectFields & {
  name: string
  created_by?: string | null
  digital_stages?: ForestStageCreate[]
}

export type ForestProjectUpdate = ForestProjectFields & {
  name?: string
  digital_stages?: ForestStageUpdate[]
}

const path = "/api/forest/projects"

export function getForestProjects(): Promise<ForestProject[]> {
  return api.get<ForestProject[]>(path)
}

export function getForestProject(projectId: string): Promise<ForestProject> {
  return api.get<ForestProject>(`${path}/${encodeURIComponent(projectId)}`)
}

export function createForestProject(payload: ForestProjectCreate): Promise<ForestProject> {
  return api.post<ForestProject>(path, payload)
}

export function updateForestProject(projectId: string, payload: ForestProjectUpdate): Promise<ForestProject> {
  return api.patch<ForestProject>(`${path}/${encodeURIComponent(projectId)}`, payload)
}

export function deleteForestProject(projectId: string): Promise<void> {
  return api.delete<void>(`${path}/${encodeURIComponent(projectId)}`)
}
