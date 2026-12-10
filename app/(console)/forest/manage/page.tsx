"use client"

import PageHeader from "@(control)/components/PageHeader"
import { insights } from "@(control)/house/data/house.mock"
import type { ForestNode } from "@lib/api/forest-nodes"
import { useForestNodes } from "@lib/hooks/use-forest-nodes"
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined"
import AddIcon from "@mui/icons-material/Add"
import EditIcon from "@mui/icons-material/Edit"
import ForestIcon from "@mui/icons-material/Forest"
import NatureIcon from "@mui/icons-material/Nature"
import PolylineIcon from "@mui/icons-material/Polyline"
import IconButton from "@mui/material/IconButton"
import PaperCard from "@app/components/PaperCard/PaperCard"
import Skeleton from "@mui/material/Skeleton"
import Stack from "@mui/material/Stack"
import Tab from "@mui/material/Tab"
import Tabs from "@mui/material/Tabs"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView"
import { TreeItem } from "@mui/x-tree-view/TreeItem"
import { useState } from "react"
import ForestNodeFormDialog, { type ForestNodeForm } from "./ForestNodeFormDialog"

const childTypes: Record<string, string> = { INSIGHT: "GROVE", GROVE: "TRUNK", TRUNK: "BRANCH" }
const nodeIcons: Record<string, typeof AccountTreeOutlinedIcon> = {
  GROVE: ForestIcon,
  TRUNK: NatureIcon,
  BRANCH: PolylineIcon,
}

export default function ForestManagePage() {
  const [form, setForm] = useState<ForestNodeForm | null>(null)
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const [selectedInsightId, setSelectedInsightId] = useState(insights[0].id)
  const { data: nodes, isLoading } = useForestNodes()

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
    const childType = childTypes[node.node_type]
    const nodeChildren = children.get(node.node_id) ?? []
    const NodeIcon = nodeIcons[node.node_type] ?? AccountTreeOutlinedIcon

    return (
      <TreeItem
        key={node.node_id}
        itemId={node.node_id}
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
          </Stack>
        }
      >
        {nodeChildren.map(renderNode)}
      </TreeItem>
    )
  }

  const selectedInsight = insights.find((insight) => insight.id === selectedInsightId)
  const root = (children.get(null) ?? []).find(
    (node) => node.node_type === "INSIGHT" && node.name === selectedInsight?.name,
  )
  const groves = root ? (children.get(root.node_id) ?? []).filter((node) => node.node_type === "GROVE") : []

  return (
    <>
      <PageHeader backLink={{ href: "/forest" }}>Forest View 管理</PageHeader>
      <PaperCard>
        <Stack gap={2}>
          <Tabs
            sx={{ flex: 1, minWidth: 0 }}
            value={selectedInsightId}
            variant="scrollable"
            onChange={(_, insightId: string) => setSelectedInsightId(insightId)}
            scrollButtons="auto"
          >
            {insights.map((insight) => (
              <Tab
                key={insight.id}
                label={insight.name}
                value={insight.id}
              />
            ))}
          </Tabs>
          {isLoading && !nodes ? (
            <Stack>
              <Skeleton height={40} />
              <Skeleton height={40} />
              <Skeleton height={40} />
              <Skeleton height={40} />
              <Skeleton height={40} />
            </Stack>
          ) : nodes && !root ? (
            <Typography color="text.secondary">找不到對應的 Insight 節點。</Typography>
          ) : root && groves.length ? (
            <SimpleTreeView
              key={root.node_id}
              expandedItems={expandedItems}
              expansionTrigger="iconContainer"
              onExpandedItemsChange={(_, ids) => setExpandedItems(ids)}
            >
              {groves.map(renderNode)}
            </SimpleTreeView>
          ) : nodes ? (
            <Typography color="text.secondary">目前沒有下層節點。</Typography>
          ) : null}
        </Stack>
      </PaperCard>
      {form ? (
        <ForestNodeFormDialog
          form={form}
          onClose={() => setForm(null)}
          onSaved={() => {
            if (form.mode === "create" && form.parent.node_type !== "INSIGHT") {
              setExpandedItems((current) => [...new Set([...current, form.parent.node_id])])
            }
            setForm(null)
          }}
        />
      ) : null}
    </>
  )
}
