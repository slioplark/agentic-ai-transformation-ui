"use client"

import PageHeader from "@(control)/components/PageHeader"
import { insights } from "@(control)/house/data/house.mock"
import { useAuth } from "@lib/hooks/use-auth"
import { useForestNodes } from "@lib/hooks/use-forest-nodes"
import Box from "@mui/material/Box"
import Stack from "@mui/material/Stack"
import Tab from "@mui/material/Tab"
import Tabs from "@mui/material/Tabs"
import { redirect } from "next/navigation"
import { useState } from "react"
import ForestNodeList from "./ForestNodeList"
import ForestProjectList, { type ForestProjectView } from "./ForestProjectList"

export default function ForestManagePage() {
  const [projectView, setProjectView] = useState<ForestProjectView>("linked")
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [selectedInsightId, setSelectedInsightId] = useState(insights[0].id)
  const { hasRole } = useAuth()
  const { data: nodes, isLoading } = useForestNodes()

  if (!hasRole("admin")) redirect("/")

  const selectedInsight = insights.find((insight) => insight.id === selectedInsightId)
  const root = (nodes ?? [])
    .filter((node) => node.parent_id === null && node.node_type === "INSIGHT" && node.name === selectedInsight?.name)
    .sort((a, b) => a.sort_order - b.sort_order)[0]

  return (
    <>
      <PageHeader backLink={{ href: "/forest" }}>Forest View 管理</PageHeader>
      <Stack gap={2}>
        <Tabs
          sx={{ flex: 1, minWidth: 0 }}
          value={selectedInsightId}
          variant="scrollable"
          scrollButtons="auto"
          onChange={(_, insightId: string) => {
            setSelectedInsightId(insightId)
            setSelectedNodeId(null)
          }}
        >
          {insights.map((insight) => (
            <Tab
              key={insight.id}
              label={`${insight.name} Insight`}
              value={insight.id}
            />
          ))}
        </Tabs>
        <Box
          sx={{
            gap: 2,
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) minmax(0, 2fr)" },
          }}
        >
          <ForestNodeList
            root={root}
            nodes={nodes}
            isLoading={isLoading}
            selectedNodeId={projectView === "linked" ? selectedNodeId : null}
            selectedInsightId={selectedInsightId}
            onSelect={(nodeId) => {
              setSelectedNodeId(nodeId)
              setProjectView("linked")
            }}
          />
          <ForestProjectList
            view={projectView}
            nodes={nodes}
            rootId={root?.node_id ?? null}
            nodesLoading={isLoading}
            selectedNodeId={selectedNodeId}
            onViewChange={(view) => {
              setSelectedNodeId(null)
              setProjectView(view)
            }}
          />
        </Box>
      </Stack>
    </>
  )
}
