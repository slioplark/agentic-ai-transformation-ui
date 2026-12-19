import ForestProjectFormDialog from "@(control)/components/ForestProjectFormDialog/ForestProjectFormDialog"
import PaperCard from "@app/components/PaperCard/PaperCard"
import Table, { type Config } from "@app/components/Table/Table"
import TextButton from "@app/components/TextButton/TextButton"
import type { ForestNode } from "@lib/api/forest-nodes"
import type { ForestProject } from "@lib/api/forest-projects"
import { useDeleteForestProject, useForestProjects } from "@lib/hooks/use-forest-projects"
import type { ForestProjectBreadcrumb } from "@lib/types/forest-view"
import DeleteIcon from "@mui/icons-material/Delete"
import EditIcon from "@mui/icons-material/Edit"
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord"
import Button from "@mui/material/Button"
import Chip from "@mui/material/Chip"
import Dialog from "@mui/material/Dialog"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import IconButton from "@mui/material/IconButton"
import Stack from "@mui/material/Stack"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import { useRef, useState } from "react"
import ForestDigitalRank from "../components/ForestDigitalRank"
import ForestProjectEditDialog from "./ForestProjectEditDialog"

const statusColors: Record<string, string> = {
  green: "success.main",
  yellow: "warning.main",
  red: "error.main",
}

export type ForestProjectView = "linked" | "unlinked" | "archived"

type ForestProjectListProps = {
  view: ForestProjectView
  nodes: ForestNode[] | undefined
  rootId: string | null
  nodesLoading: boolean
  selectedNodeId: string | null
  onViewChange: (view: ForestProjectView) => void
}

function getDescendantIds(rootId: string | null, nodes: readonly ForestNode[]) {
  const ids = new Set<string>()
  if (!rootId) return ids

  const children = new Map<string, string[]>()
  for (const node of nodes) {
    if (!node.parent_id) continue
    const siblings = children.get(node.parent_id) ?? []
    siblings.push(node.node_id)
    children.set(node.parent_id, siblings)
  }

  const pending = [rootId]
  while (pending.length) {
    const nodeId = pending.pop()!
    if (ids.has(nodeId)) continue
    ids.add(nodeId)
    pending.push(...(children.get(nodeId) ?? []))
  }
  return ids
}

export default function ForestProjectList({
  view,
  nodes,
  rootId,
  nodesLoading,
  selectedNodeId,
  onViewChange,
}: ForestProjectListProps) {
  const deleting = useRef(false)
  const { data: projects, isLoading } = useForestProjects()
  const { isMutating, trigger: deleteProject } = useDeleteForestProject()
  const [editingProject, setEditingProject] = useState<ForestProject | null>(null)
  const [deletingProject, setDeletingProject] = useState<ForestProject | null>(null)
  const [selectedProject, setSelectedProject] = useState<ForestProject | null>(null)

  const handleDelete = async () => {
    if (!deletingProject || deleting.current) return

    deleting.current = true
    try {
      const deleted = await deleteProject(deletingProject.project_id, { throwOnError: false })
      if (deleted !== undefined) setDeletingProject(null)
    } finally {
      deleting.current = false
    }
  }

  let insightLabel = ""
  const breadcrumb: ForestProjectBreadcrumb = { grove: "" }
  if (selectedProject?.forest_node_id) {
    const nodesById = new Map((nodes ?? []).map((node) => [node.node_id, node]))
    const visited = new Set<string>()
    let node = nodesById.get(selectedProject.forest_node_id)
    while (node && !visited.has(node.node_id)) {
      visited.add(node.node_id)
      if (node.node_type === "INSIGHT") insightLabel = node.name ?? ""
      if (node.node_type === "GROVE") breadcrumb.grove = node.name ?? ""
      if (node.node_type === "TRUNK") breadcrumb.trunk = node.name ?? undefined
      if (node.node_type === "BRANCH") breadcrumb.branch = node.name ?? undefined
      node = node.parent_id ? nodesById.get(node.parent_id) : undefined
    }
  }

  const scopeIds = getDescendantIds(selectedNodeId ?? rootId, nodes ?? [])
  const loading = (isLoading && !projects) || (view === "linked" && !nodes && nodesLoading)
  const filteredProjects = (projects ?? [])
    .filter((project) => {
      if (view === "archived") return !!project.is_archived
      if (project.is_archived) return false
      if (view === "unlinked") return project.forest_node_id === null
      return !!project.forest_node_id && scopeIds.has(project.forest_node_id)
    })
    .sort(
      (first, second) => (first.sort_order ?? Number.MAX_SAFE_INTEGER) - (second.sort_order ?? Number.MAX_SAFE_INTEGER),
    )

  const configs: Config<ForestProject>[] = [
    {
      key: "status",
      header: "Status",
      alignment: "center",
      render: (project) => (
        <Tooltip title={project.status?.trim() || "未設定"}>
          <FiberManualRecordIcon
            sx={{
              color: statusColors[project.status?.trim().toLowerCase() ?? ""] ?? "text.disabled",
              fontSize: 12,
            }}
          />
        </Tooltip>
      ),
    },
    {
      key: "name",
      header: "Name",
      render: (project) => (
        <TextButton
          sx={{ textAlign: "left", whiteSpace: "normal", overflowWrap: "anywhere" }}
          onClick={() => setSelectedProject(project)}
        >
          {project.name || "—"}
        </TextButton>
      ),
    },
    {
      key: "digitalRank",
      header: "Digital Rank",
      render: (project) =>
        project.current_digital_rank && project.target_digital_rank ? (
          <ForestDigitalRank
            targetRank={project.target_digital_rank}
            currentRank={project.current_digital_rank}
          />
        ) : null,
    },
    {
      key: "actions",
      header: "",
      render: (project) => (
        <Stack direction="row">
          <Tooltip title="編輯">
            <span>
              <IconButton
                size="small"
                color="warning"
                disabled={nodesLoading && !!project.forest_node_id}
                onClick={() => setEditingProject(project)}
              >
                <EditIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="刪除">
            <span>
              <IconButton
                size="small"
                color="error"
                disabled={isMutating}
                onClick={() => setDeletingProject(project)}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      ),
    },
  ]

  return (
    <PaperCard sx={{ minWidth: 0 }}>
      <Stack
        gap={1}
        flexWrap="wrap"
        direction="row"
        alignItems="center"
        justifyContent="space-between"
      >
        <Typography variant="h6">
          Forest Projects{filteredProjects.length ? ` · ${filteredProjects.length}` : ""}
        </Typography>
        <Stack
          gap={1}
          flexWrap="wrap"
          direction="row"
        >
          <Chip
            label="已關聯"
            color="primary"
            variant={view === "linked" && !selectedNodeId ? "filled" : "outlined"}
            onClick={() => onViewChange("linked")}
          />
          <Chip
            label="未關聯"
            color="primary"
            variant={view === "unlinked" ? "filled" : "outlined"}
            onClick={() => onViewChange("unlinked")}
          />
          <Chip
            label="已封存"
            color="primary"
            variant={view === "archived" ? "filled" : "outlined"}
            onClick={() => onViewChange("archived")}
          />
        </Stack>
      </Stack>
      <Table
        list={filteredProjects}
        configs={configs}
        loading={loading}
        getRowKey={(project) => project.project_id}
      />
      {selectedProject ? (
        <ForestProjectFormDialog
          key={selectedProject.project_id}
          project={selectedProject}
          breadcrumb={breadcrumb}
          insightLabel={insightLabel}
          onClose={() => setSelectedProject(null)}
        />
      ) : null}
      {editingProject ? (
        <ForestProjectEditDialog
          key={editingProject.project_id}
          nodes={nodes ?? []}
          rootId={rootId}
          project={editingProject}
          onClose={() => setEditingProject(null)}
        />
      ) : null}
      {deletingProject ? (
        <Dialog
          open
          onClose={() => !isMutating && setDeletingProject(null)}
        >
          <DialogTitle>刪除專案</DialogTitle>
          <DialogContent>
            <Stack gap={2}>
              <Typography>確定要刪除「{deletingProject.name}」。</Typography>
              <Stack
                gap={1}
                direction="row"
                justifyContent="flex-end"
              >
                <Button
                  disabled={isMutating}
                  onClick={() => setDeletingProject(null)}
                >
                  取消
                </Button>
                <Button
                  color="error"
                  loading={isMutating}
                  variant="contained"
                  onClick={() => void handleDelete()}
                >
                  刪除
                </Button>
              </Stack>
            </Stack>
          </DialogContent>
        </Dialog>
      ) : null}
    </PaperCard>
  )
}
