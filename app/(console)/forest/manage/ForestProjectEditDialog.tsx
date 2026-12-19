import FormFields, { type FormRowConfig } from "@app/components/FormFields/FormFields"
import type { SelectFieldOption } from "@app/components/SelectField/SelectField"
import type { ForestNode } from "@lib/api/forest-nodes"
import type { ForestProject, ForestProjectUpdate } from "@lib/api/forest-projects"
import { useSaveForestProject } from "@lib/hooks/use-forest-projects"
import Button from "@mui/material/Button"
import Dialog from "@mui/material/Dialog"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import Stack from "@mui/material/Stack"
import { useEffect, useRef, useState } from "react"
import { useForm, useWatch } from "react-hook-form"

type ForestProjectEditDialogProps = {
  nodes: ForestNode[]
  rootId: string | null
  project: ForestProject
  onClose: () => void
}

type ForestProjectEditValues = {
  name: string | null
  trunk: string | null
  branch: string | null
  project_type: string | null
  project_level: string | null
  digital_stage: string | null
  digital_stages: { digital_stage: string | null }[]
  execution_team: string | null
  development_team: string | null
  target_digital_rank: string | null
  current_digital_rank: string | null
}

const projectLevels = ["Key MT project", "Key policy", "Key topic", "L1 task"]
const projectTypes = ["A", "K", "M"]
const digitalRanks = ["R0", "R1", "R2", "R3", "R4", "R5"]
const digitalStages = ["D1", "D2", "D3", "D4", "D5"]

function getOptions(values: readonly string[], selected: string | null, allowEmpty = true): SelectFieldOption[] {
  return [
    ...(allowEmpty ? [{ value: "", label: "未設定" }] : []),
    ...(selected && !values.includes(selected) ? [{ value: selected, label: selected }] : []),
    ...values.map((value) => ({ value, label: value })),
  ]
}

function getNodeSelection(nodes: readonly ForestNode[], nodeId: string | null) {
  const nodesById = new Map(nodes.map((node) => [node.node_id, node]))
  const visited = new Set<string>()
  const selection = { trunk: null as string | null, branch: null as string | null, insight: null as string | null }
  let node = nodeId ? nodesById.get(nodeId) : undefined

  while (node && !visited.has(node.node_id)) {
    visited.add(node.node_id)
    if (node.node_type === "TRUNK") selection.trunk = node.node_id
    if (node.node_type === "BRANCH") selection.branch = node.node_id
    if (node.node_type === "INSIGHT") selection.insight = node.node_id
    node = node.parent_id ? nodesById.get(node.parent_id) : undefined
  }

  return selection
}

export default function ForestProjectEditDialog({ nodes, rootId, project, onClose }: ForestProjectEditDialogProps) {
  const saving = useRef(false)
  const [initialSelection] = useState(() => getNodeSelection(nodes, project.forest_node_id))
  const { control, setValue, handleSubmit } = useForm<ForestProjectEditValues>({
    defaultValues: {
      name: project.name,
      trunk: initialSelection.trunk,
      branch: initialSelection.branch,
      project_type: project.project_type,
      project_level: project.project_level,
      digital_stage: project.digital_stage,
      digital_stages: Array.from({ length: 4 }, (_, index) => ({
        digital_stage: project.digital_stages[index]?.digital_stage ?? null,
      })),
      execution_team: project.execution_team,
      development_team: project.development_team,
      target_digital_rank: project.target_digital_rank,
      current_digital_rank: project.current_digital_rank,
    },
  })
  const [trunk, branch] = useWatch({ name: ["trunk", "branch"], control })
  const { trigger, isMutating } = useSaveForestProject()

  useEffect(() => {
    const branchNode = nodes.find((node) => node.node_id === branch)
    if (branchNode && branchNode.parent_id !== trunk) {
      setValue("branch", null, { shouldDirty: true })
    }
  }, [nodes, trunk, branch, setValue])

  const nodesById = new Map(nodes.map((node) => [node.node_id, node]))
  const insightId = initialSelection.insight ?? rootId
  const trunkOptions: SelectFieldOption[] = [
    { value: "", label: "未設定" },
    ...nodes
      .filter((node) => {
        const grove = node.parent_id ? nodesById.get(node.parent_id) : undefined
        return (
          !!insightId && node.node_type === "TRUNK" && grove?.node_type === "GROVE" && grove.parent_id === insightId
        )
      })
      .sort((first, second) => first.sort_order - second.sort_order)
      .map((node) => {
        const grove = node.parent_id ? nodesById.get(node.parent_id) : undefined
        const label = [grove?.name, node.name || "未命名"].filter(Boolean).join(" • ")
        return { value: node.node_id, label }
      }),
  ]
  const branchOptions: SelectFieldOption[] = [
    { value: "", label: "未設定" },
    ...nodes
      .filter((node) => node.node_type === "BRANCH" && node.parent_id === trunk)
      .sort((first, second) => first.sort_order - second.sort_order)
      .map((node) => ({ value: node.node_id, label: node.name || "未命名" })),
  ]
  const selectedBranch = branch ? nodesById.get(branch) : undefined
  if (selectedBranch && !branchOptions.some((option) => option.value === branch)) {
    branchOptions.push({ value: selectedBranch.node_id, label: selectedBranch.name || "未命名" })
  }

  const stageFields = Array.from({ length: 4 }, (_, index) => {
    const stage = project.digital_stages[index]
    return {
      type: "select" as const,
      name: `digital_stages.${index}.digital_stage` as const,
      label: stage ? `${stage.year} Q${stage.quarter}` : `Digital Stage ${index + 1}`,
      options: getOptions(digitalStages, stage?.digital_stage ?? null, !stage),
      disabled: !stage,
    }
  })

  const configs: FormRowConfig<ForestProjectEditValues>[] = [
    {
      fields: [
        {
          type: "text",
          name: "name",
          label: "Name",
          rules: { validate: (value) => (typeof value === "string" && value.trim().length > 0) || "請輸入名稱。" },
          required: true,
          slotProps: { htmlInput: { maxLength: 500 } },
        },
      ],
    },
    {
      fields: [
        {
          type: "select",
          name: "project_level",
          label: "Project Level",
          options: getOptions(projectLevels, project.project_level),
        },
        {
          type: "select",
          name: "project_type",
          label: "Project Type",
          options: getOptions(projectTypes, project.project_type),
        },
        { type: "select", name: "trunk", label: "Trunk", options: trunkOptions },
        { type: "select", name: "branch", label: "Branch", options: branchOptions, disabled: !trunk },
      ],
    },
    {
      fields: [
        { type: "text", name: "execution_team", label: "Execution Team", slotProps: { htmlInput: { maxLength: 200 } } },
        {
          type: "text",
          name: "development_team",
          label: "Development Team",
          slotProps: { htmlInput: { maxLength: 200 } },
        },
      ],
    },
    {
      fields: [
        {
          type: "select",
          name: "digital_stage",
          label: "Digital Stage",
          options: getOptions(digitalStages, project.digital_stage),
        },
        {
          type: "select",
          name: "current_digital_rank",
          label: "Current Digital Rank",
          options: getOptions(digitalRanks, project.current_digital_rank),
        },
        {
          type: "select",
          name: "target_digital_rank",
          label: "Target Digital Rank",
          options: getOptions(digitalRanks, project.target_digital_rank),
        },
      ],
    },
    {
      fields: [stageFields[0], ...stageFields.slice(1)],
    },
  ]

  const handleSave = async ({ name, trunk, branch, digital_stages, ...fields }: ForestProjectEditValues) => {
    if (!name?.trim() || saving.current) return

    const stages = project.digital_stages.map((stage, index) => ({
      year: stage.year,
      quarter: stage.quarter,
      stage_id: stage.stage_id,
      digital_stage: digital_stages[index]?.digital_stage ?? stage.digital_stage,
    }))
    const stagesChanged = stages.some(
      (stage, index) => stage.digital_stage !== project.digital_stages[index].digital_stage,
    )
    const branchNode = branch ? nodesById.get(branch) : undefined
    const selectedTrunk = trunk ?? null
    const selectedBranch = branchNode && branchNode.parent_id !== selectedTrunk ? null : (branch ?? null)
    const nodeChanged = selectedTrunk !== initialSelection.trunk || selectedBranch !== initialSelection.branch
    const payload: ForestProjectUpdate = {
      name,
      forest_node_id: nodeChanged ? selectedBranch || selectedTrunk : project.forest_node_id,
      ...fields,
      ...(stagesChanged ? { digital_stages: stages } : {}),
    }

    saving.current = true
    try {
      const saved = await trigger({ mode: "edit", payload, projectId: project.project_id }, { throwOnError: false })
      if (saved) onClose()
    } finally {
      saving.current = false
    }
  }

  return (
    <Dialog
      open
      maxWidth="lg"
      onClose={() => !isMutating && onClose()}
    >
      <DialogTitle>編輯</DialogTitle>
      <DialogContent>
        <Stack
          gap={2}
          component="form"
          onSubmit={(event) => event.preventDefault()}
        >
          <FormFields
            control={control}
            configs={configs}
          />
          <Stack
            gap={1}
            direction="row"
            justifyContent="flex-end"
          >
            <Button
              disabled={isMutating}
              onClick={onClose}
            >
              取消
            </Button>
            <Button
              type="submit"
              variant="contained"
              loading={isMutating}
              onClick={() => void handleSubmit(handleSave)()}
            >
              儲存
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  )
}
