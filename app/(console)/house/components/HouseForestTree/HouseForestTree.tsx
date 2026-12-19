import ForestProjectFormDialog from "@(control)/components/ForestProjectFormDialog/ForestProjectFormDialog"
import { getForestProjectBreadcrumb } from "@(control)/components/ForestView/forestViewUtils"
import StatusChip from "@app/components/StatusChip/StatusChip"
import TextButton from "@app/components/TextButton/TextButton"
import type { ForestProject } from "@lib/api/forest-projects"
import type { ForestBranch, ForestGrove, ForestProjectBreadcrumb, ForestTrunk } from "@lib/types/forest-view"
import EnergySavingsLeafIcon from "@mui/icons-material/EnergySavingsLeaf"
import ForestIcon from "@mui/icons-material/Forest"
import NatureIcon from "@mui/icons-material/Nature"
import Polyline from "@mui/icons-material/Polyline"
import Box from "@mui/material/Box"
import Typography from "@mui/material/Typography"
import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView"
import { TreeItem } from "@mui/x-tree-view/TreeItem"
import type { ElementType } from "react"
import { useState } from "react"

type HouseForestTreeProps = {
  id: string
  label: string
  groves: readonly ForestGrove[]
}

type SelectedProject = {
  project: ForestProject
  breadcrumb: ForestProjectBreadcrumb
}

function getProjectLabels(project: ForestProject) {
  const rank = project.current_digital_rank
  return [...(rank ? [rank] : []), ...(project.digital_stage ? [project.digital_stage] : [])]
}

function HouseForestTreeLabel({
  title,
  count,
  labels = [],
  icon: Icon,
  onTitleClick,
}: {
  title: string
  count?: number
  labels?: readonly string[]
  icon: ElementType
  onTitleClick?: () => void
}) {
  return (
    <Box
      sx={{ alignItems: "center", display: "flex", gap: 1, minWidth: 0, width: "100%" }}
      component="span"
    >
      <Icon sx={{ color: "success.main" }} />
      {onTitleClick ? (
        <TextButton
          sx={{
            display: "block",
            flex: 1,
            minWidth: 0,
            overflow: "hidden",
            textAlign: "left",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
          onClick={(event) => {
            event.stopPropagation()
            onTitleClick()
          }}
        >
          {title}
        </TextButton>
      ) : (
        <Box
          sx={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
          component="span"
        >
          {title}
        </Box>
      )}
      {labels.map((label) => {
        return (
          <StatusChip
            sx={{ flexShrink: 0 }}
            key={label}
            label={label}
            color="primary"
            variant="outlined"
          />
        )
      })}
      {count !== undefined && count > 0 ? (
        <StatusChip
          sx={{ flexShrink: 0, ml: "auto" }}
          label={String(count)}
          color="success"
        />
      ) : null}
    </Box>
  )
}

export default function HouseForestTree({ id, label, groves }: HouseForestTreeProps) {
  const [selectedProject, setSelectedProject] = useState<SelectedProject | null>(null)

  const renderProject = (grove: ForestGrove, project: ForestProject, trunk?: ForestTrunk, branch?: ForestBranch) => (
    <TreeItem
      key={`project-${project.project_id}`}
      label={
        <HouseForestTreeLabel
          title={project.name}
          labels={getProjectLabels(project)}
          icon={EnergySavingsLeafIcon}
          onTitleClick={() =>
            setSelectedProject({ project, breadcrumb: getForestProjectBreadcrumb(project, grove, trunk, branch) })
          }
        />
      }
      itemId={`${id}-project-${project.project_id}`}
    />
  )

  const renderBranch = (grove: ForestGrove, trunk: ForestTrunk, branch: ForestBranch) => (
    <TreeItem
      key={`branch-${branch.node.node_id}`}
      label={
        <HouseForestTreeLabel
          title={branch.node.name ?? ""}
          count={branch.projects.length}
          icon={Polyline}
        />
      }
      itemId={`${id}-branch-${branch.node.node_id}`}
      disabled={branch.projects.length === 0}
    >
      {branch.projects.map((project) => renderProject(grove, project, trunk, branch))}
    </TreeItem>
  )

  const renderTrunk = (grove: ForestGrove, trunk: ForestTrunk) => {
    const children = [
      ...trunk.projects.map((project) => renderProject(grove, project, trunk)),
      ...trunk.branches.map((branch) => renderBranch(grove, trunk, branch)),
    ]
    if (!trunk.node.name) return children

    const projectCount =
      trunk.projects.length + trunk.branches.reduce((count, branch) => count + branch.projects.length, 0)
    return [
      <TreeItem
        key={`trunk-${trunk.node.node_id}`}
        label={
          <HouseForestTreeLabel
            title={trunk.node.name}
            count={projectCount}
            icon={NatureIcon}
          />
        }
        itemId={`${id}-trunk-${trunk.node.node_id}`}
      >
        {children}
      </TreeItem>,
    ]
  }

  return (
    <>
      {groves.length ? (
        <SimpleTreeView
          sx={{
            margin: "0 -8px",
            "& .MuiTreeItem-label": { flex: 1, minWidth: 0, py: 0.5 },
          }}
        >
          {groves.map((grove) => (
            <TreeItem
              key={`grove-${grove.node.node_id}`}
              label={
                <HouseForestTreeLabel
                  title={grove.node.name ?? ""}
                  count={grove.projectCount}
                  icon={ForestIcon}
                />
              }
              itemId={`${id}-grove-${grove.node.node_id}`}
            >
              {grove.projects.map((project) => renderProject(grove, project))}
              {grove.trunks.flatMap((trunk) => renderTrunk(grove, trunk))}
            </TreeItem>
          ))}
        </SimpleTreeView>
      ) : (
        <Typography color="text.secondary">目前沒有可顯示的資料。</Typography>
      )}
      {selectedProject ? (
        <ForestProjectFormDialog
          key={selectedProject.project.project_id}
          project={selectedProject.project}
          breadcrumb={selectedProject.breadcrumb}
          insightLabel={label}
          onClose={() => setSelectedProject(null)}
        />
      ) : null}
    </>
  )
}
