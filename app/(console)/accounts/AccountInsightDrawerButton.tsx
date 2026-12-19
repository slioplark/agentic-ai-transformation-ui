"use client"

import { useForestViews } from "@(control)/components/ForestView/useForestViews"
import type { ForestProject } from "@lib/api/forest-projects"
import type { ForestViewData } from "@lib/types/forest-view"
import SearchIcon from "@mui/icons-material/Search"
import Box from "@mui/material/Box"
import IconButton from "@mui/material/IconButton"
import InputAdornment from "@mui/material/InputAdornment"
import Skeleton from "@mui/material/Skeleton"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import { useState } from "react"
import AccountInsightGroup, { type TreeItem } from "./AccountInsightGroup"
import AccountsScopeDrawerButton from "./AccountsScopeDrawerButton"

function buildProjectItems(
  projects: readonly ForestProject[],
  searchQuery: string,
  ancestorMatches: boolean,
): TreeItem[] {
  return projects
    .filter((project) => ancestorMatches || project.name.toLowerCase().includes(searchQuery))
    .map((project) => ({ id: `project:${project.project_id}`, label: project.name, projectId: project.project_id }))
}

function buildInsightGroups(forestViews: readonly ForestViewData[], searchQuery: string) {
  return forestViews.map(({ insight, groves }) => {
    const projectIds = groves.flatMap((grove) =>
      [
        ...grove.projects,
        ...grove.trunks.flatMap((trunk) => [...trunk.projects, ...trunk.branches.flatMap((branch) => branch.projects)]),
      ].map((project) => project.project_id),
    )
    const items: TreeItem[] = groves.flatMap((grove) => {
      const groveName = grove.node.name ?? ""
      const groveMatches = groveName.toLowerCase().includes(searchQuery)
      const children = buildProjectItems(grove.projects, searchQuery, groveMatches)
      children.push(
        ...grove.trunks.flatMap((trunk) => {
          const trunkMatches = groveMatches || Boolean(trunk.node.name?.toLowerCase().includes(searchQuery))
          const trunkChildren = buildProjectItems(trunk.projects, searchQuery, trunkMatches)
          trunkChildren.push(
            ...trunk.branches.flatMap((branch) => {
              const branchName = branch.node.name ?? ""
              const branchMatches = trunkMatches || branchName.toLowerCase().includes(searchQuery)
              const branchProjects = buildProjectItems(branch.projects, searchQuery, branchMatches)
              if (searchQuery && branchProjects.length === 0) return []
              return [
                {
                  id: `branch:${branch.node.node_id}`,
                  label: branchName,
                  disabled: branchProjects.length === 0,
                  children: branchProjects,
                },
              ]
            }),
          )
          if (!trunk.node.name) return trunkChildren
          if (searchQuery && trunkChildren.length === 0) return []
          return [
            {
              id: `trunk:${trunk.node.node_id}`,
              label: trunk.node.name,
              disabled: trunkChildren.every((child) => child.disabled),
              children: trunkChildren,
            },
          ]
        }),
      )
      if (searchQuery && children.length === 0) return []
      return [
        {
          id: `grove:${grove.node.node_id}`,
          label: groveName,
          disabled: children.every((child) => child.disabled),
          children,
        },
      ]
    })
    return { insight, projectIds, items }
  })
}

function AccountsInsightDrawerContent({
  name,
  selectedIds,
  onChange,
}: {
  name: string
  selectedIds: string[]
  onChange: (ids: string[]) => void
}) {
  const [searchTerm, setSearchTerm] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const { data: forestViews, isLoading, error } = useForestViews()
  const groups = buildInsightGroups(forestViews ?? [], searchQuery)

  const selectedCount = groups.reduce(
    (count, group) => count + group.projectIds.filter((id) => selectedIds.includes(id)).length,
    0,
  )

  return (
    <>
      <Stack gap={0.5}>
        <Typography
          color="text.secondary"
          variant="body2"
        >
          專案授權
        </Typography>
        <Typography variant="h3">{name}</Typography>
      </Stack>
      <Stack
        gap={0.5}
        flexWrap="wrap"
        alignItems="center"
        flexDirection="row"
        justifyContent="space-between"
      >
        <TextField
          size="small"
          value={searchTerm}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    edge="end"
                    onClick={() => setSearchQuery(searchTerm.trim().toLowerCase())}
                  >
                    <SearchIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
        <Typography
          color="text.secondary"
          variant="body2"
        >
          已選擇{" "}
          <Box
            sx={{ color: "secondary.main", fontWeight: 700 }}
            component="span"
          >
            {selectedCount}
          </Box>{" "}
          個專案
        </Typography>
      </Stack>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))" },
          gap: 2,
        }}
      >
        {isLoading && !error && !forestViews
          ? Array.from({ length: 4 }, (_, index) => (
              <Skeleton
                key={index}
                height={180}
                variant="rounded"
              />
            ))
          : null}
        {groups.map(({ insight, projectIds, items }) => (
          <AccountInsightGroup
            key={insight.node_id}
            items={items}
            insight={insight}
            projectIds={projectIds}
            searchQuery={searchQuery}
            selectedIds={selectedIds}
            onChange={onChange}
          />
        ))}
      </Box>
    </>
  )
}

type AccountInsightDrawerButtonProps = {
  name: string
  selectedIds: string[]
  onSave: (ids: string[]) => void
}

export default function AccountInsightDrawerButton(props: AccountInsightDrawerButtonProps) {
  return (
    <AccountsScopeDrawerButton
      {...props}
      title="編輯專案權限"
      content={AccountsInsightDrawerContent}
    />
  )
}
