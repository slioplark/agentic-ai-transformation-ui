import { getGroveInterviewStatus } from "@(control)/components/ForestView/forestViewUtils"
import PaperCard from "@app/components/PaperCard/PaperCard"
import type { ForestNode } from "@lib/api/forest-nodes"
import type { ForestInterviewStatus } from "@lib/types/forest-view"
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined"
import AddIcon from "@mui/icons-material/Add"
import EditIcon from "@mui/icons-material/Edit"
import ForestIcon from "@mui/icons-material/Forest"
import NatureIcon from "@mui/icons-material/Nature"
import PolylineIcon from "@mui/icons-material/Polyline"
import Chip from "@mui/material/Chip"
import IconButton from "@mui/material/IconButton"
import Skeleton from "@mui/material/Skeleton"
import Stack from "@mui/material/Stack"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView"
import { TreeItem } from "@mui/x-tree-view/TreeItem"
import { useState } from "react"
import ForestNodeFormDialog, { type ForestNodeForm } from "./ForestNodeFormDialog"

const childTypes: Record<string, string> = { GROVE: "TRUNK", TRUNK: "BRANCH", INSIGHT: "GROVE" }
const nodeIcons: Record<string, typeof AccountTreeOutlinedIcon> = {
  GROVE: ForestIcon,
  TRUNK: NatureIcon,
  BRANCH: PolylineIcon,
}
const interviewStatusLabels: Record<ForestInterviewStatus, string> = {
  pending: "待訪談",
  ongoing: "訪談中",
  completed: "已訪談",
}

type ForestNodeListProps = {
  root: ForestNode | undefined
  nodes: ForestNode[] | undefined
  isLoading: boolean
  selectedNodeId: string | null
  selectedInsightId: string
  onSelect: (nodeId: string | null) => void
}

export default function ForestNodeList({
  root,
  nodes,
  isLoading,
  selectedNodeId,
  selectedInsightId,
  onSelect,
}: ForestNodeListProps) {
  const [form, setForm] = useState<ForestNodeForm | null>(null)
  const [expandedItems, setExpandedItems] = useState<Record<string, string[]>>({})

  const children = new Map<string | null, ForestNode[]>()
  for (const node of nodes ?? []) {
    const siblings = children.get(node.parent_id) ?? []
    siblings.push(node)
    children.set(node.parent_id, siblings)
  }
  for (const siblings of children.values()) siblings.sort((a, b) => a.sort_order - b.sort_order)

  const openCreateChild = (parent: ForestNode) => {
    const nodeType = childTypes[parent.node_type]
    if (!nodeType) return
    const siblings = children.get(parent.node_id) ?? []
    setForm({
      mode: "create",
      parent,
      nodeType,
      sortOrder: Math.max(0, ...siblings.map((child) => child.sort_order)) + 1,
    })
  }

  const renderNode = (node: ForestNode): React.ReactNode => {
    const NodeIcon = nodeIcons[node.node_type] ?? AccountTreeOutlinedIcon

    const childType = childTypes[node.node_type]
    const nodeChildren = children.get(node.node_id) ?? []
    const interviewStatus =
      node.node_type === "GROVE" && node.parent_id === root?.node_id
        ? getGroveInterviewStatus(
            nodeChildren
              .filter((child) => child.node_type === "TRUNK")
              .flatMap((trunk) => (children.get(trunk.node_id) ?? []).filter((child) => child.node_type === "BRANCH")),
          )
        : null

    return (
      <TreeItem
        key={node.node_id}
        label={
          <Stack
            gap={1}
            flexWrap="wrap"
            direction="row"
            alignItems="center"
          >
            <NodeIcon
              color="success"
              fontSize="small"
            />
            <Typography variant="body2">{node.name || "未命名"}</Typography>
            <Stack
              gap={0.5}
              direction="row"
              onKeyDown={(event) => event.stopPropagation()}
            >
              <Tooltip title="編輯">
                <IconButton
                  size="small"
                  onClick={(event) => {
                    event.stopPropagation()
                    setForm({ mode: "edit", node })
                  }}
                >
                  <EditIcon
                    color="warning"
                    fontSize="small"
                  />
                </IconButton>
              </Tooltip>
              {childType ? (
                <Tooltip title="新增">
                  <IconButton
                    size="small"
                    onClick={(event) => {
                      event.stopPropagation()
                      openCreateChild(node)
                    }}
                  >
                    <AddIcon color="primary" />
                  </IconButton>
                </Tooltip>
              ) : null}
            </Stack>
            {interviewStatus ? (
              <Chip
                sx={{ ml: "auto" }}
                size="small"
                label={interviewStatusLabels[interviewStatus]}
                color="primary"
                variant="outlined"
              />
            ) : null}
            {node.node_type === "BRANCH" && node.digital_rank ? (
              <Chip
                sx={{ ml: "auto" }}
                size="small"
                label={node.digital_rank}
              />
            ) : null}
          </Stack>
        }
        itemId={node.node_id}
      >
        {nodeChildren.map(renderNode)}
      </TreeItem>
    )
  }

  const groves = root ? (children.get(root.node_id) ?? []).filter((node) => node.node_type === "GROVE") : []
  const selectedExpandedItems = expandedItems[selectedInsightId] ?? groves.map((grove) => grove.node_id)

  return (
    <>
      <PaperCard>
        <Typography
          variant="h6"
          lineHeight="32px"
        >
          Forest Nodes
        </Typography>
        {isLoading && !nodes ? (
          <Stack>
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton
                key={index}
                height={40}
              />
            ))}
          </Stack>
        ) : root && groves.length ? (
          <SimpleTreeView
            key={root.node_id}
            selectedItems={selectedNodeId}
            expandedItems={selectedExpandedItems}
            onSelectedItemsChange={(_, nodeId) => onSelect(nodeId)}
            onExpandedItemsChange={(_, ids) =>
              setExpandedItems((current) => ({ ...current, [selectedInsightId]: ids }))
            }
          >
            {groves.map(renderNode)}
          </SimpleTreeView>
        ) : (
          <Typography
            mx="auto"
            color="text.secondary"
          >
            目前沒有可顯示的資料
          </Typography>
        )}
      </PaperCard>
      {form ? (
        <ForestNodeFormDialog
          form={form}
          onClose={() => setForm(null)}
          onSaved={() => {
            if (form.mode === "create" && form.parent.node_type !== "INSIGHT") {
              setExpandedItems((current) => ({
                ...current,
                [selectedInsightId]: [
                  ...new Set([...(current[selectedInsightId] ?? selectedExpandedItems), form.parent.node_id]),
                ],
              }))
            }
            setForm(null)
          }}
        />
      ) : null}
    </>
  )
}
