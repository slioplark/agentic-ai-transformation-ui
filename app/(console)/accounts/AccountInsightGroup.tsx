import { insights } from "@(control)/house/data/house.mock"
import type { ForestNode } from "@lib/api/forest-nodes"
import Box from "@mui/material/Box"
import Checkbox from "@mui/material/Checkbox"
import FormControlLabel from "@mui/material/FormControlLabel"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { RichTreeView } from "@mui/x-tree-view/RichTreeView"

export type TreeItem = { id: string; label: string; children?: TreeItem[]; projectId?: string; disabled?: boolean }

type AccountInsightGroupProps = {
  items: TreeItem[]
  insight: ForestNode
  projectIds: string[]
  searchQuery: string
  selectedIds: string[]
  onChange: (ids: string[]) => void
}

const selectionPropagation = { parents: true, descendants: true }
const isItemSelectionDisabled = (item: TreeItem) => Boolean(item.disabled)
const insightNames = new Map(insights.map((insight) => [insight.name, insight.chineseName]))

function getProjectIds(items: readonly TreeItem[]): string[] {
  return items.flatMap((item) => (item.projectId ? [item.projectId] : getProjectIds(item.children ?? [])))
}

function getExpandedItemIds(items: readonly TreeItem[]): string[] {
  return items.flatMap((item) => (item.children?.length ? [item.id, ...getExpandedItemIds(item.children)] : []))
}

export default function AccountInsightGroup({
  items,
  insight,
  projectIds,
  searchQuery,
  selectedIds,
  onChange,
}: AccountInsightGroupProps) {
  const visibleProjectIds = getProjectIds(items)
  const allSelected = projectIds.length > 0 && projectIds.every((id) => selectedIds.includes(id))
  const someSelected = projectIds.some((id) => selectedIds.includes(id))
  const groupSelectedCount = projectIds.filter((id) => selectedIds.includes(id)).length

  return (
    <Box
      sx={{
        border: 1,
        borderColor: "divider",
        borderRadius: 2,
        bgcolor: "background.paper",
        overflowX: "auto",
      }}
    >
      <Stack
        sx={{
          p: 1,
          bgcolor: "background.default",
          borderBottom: 1,
          borderColor: "divider",
        }}
        gap={1}
        direction="row"
        alignItems="center"
        justifyContent="space-between"
      >
        <FormControlLabel
          sx={{ m: 0 }}
          label={
            <Stack>
              <Typography variant="h6">{insight.name ?? "—"}</Typography>
              <Typography
                color="text.secondary"
                variant="body2"
              >
                {insightNames.get(insight.name ?? "—")}
              </Typography>
            </Stack>
          }
          control={
            <Checkbox
              checked={allSelected}
              disabled={projectIds.length === 0}
              indeterminate={someSelected && !allSelected}
              onChange={(event) => {
                const group = new Set(projectIds)
                onChange(
                  event.target.checked
                    ? [...selectedIds.filter((id) => !group.has(id)), ...projectIds]
                    : selectedIds.filter((id) => !group.has(id)),
                )
              }}
            />
          }
        />
        <Typography
          sx={{ flexShrink: 0 }}
          color="text.secondary"
          variant="body2"
        >
          {groupSelectedCount} / {projectIds.length}
        </Typography>
      </Stack>
      {items.length ? (
        <RichTreeView
          multiSelect
          checkboxSelection
          sx={{ p: 1, minWidth: "max-content" }}
          key={searchQuery}
          items={items}
          selectedItems={visibleProjectIds.filter((id) => selectedIds.includes(id)).map((id) => `project:${id}`)}
          expansionTrigger="iconContainer"
          defaultExpandedItems={searchQuery ? getExpandedItemIds(items) : []}
          selectionPropagation={selectionPropagation}
          onSelectedItemsChange={(_, ids) => {
            const visible = new Set(visibleProjectIds)
            const selected = ids.filter((id) => id.startsWith("project:")).map((id) => id.slice("project:".length))
            onChange([...selectedIds.filter((id) => !visible.has(id)), ...selected])
          }}
          isItemSelectionDisabled={isItemSelectionDisabled}
        />
      ) : (
        <Typography
          sx={{ p: 2 }}
          color="text.secondary"
          variant="body2"
        >
          找不到符合條件的專案。
        </Typography>
      )}
    </Box>
  )
}
