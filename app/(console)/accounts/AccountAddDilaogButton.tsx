"use client"

import FormFields, { type FormRowConfig } from "@app/components/FormFields/FormFields"
import type { UserRole } from "@lib/api/users"
import { useCreateUser } from "@lib/hooks/use-create-user"
import AddIcon from "@mui/icons-material/Add"
import Button from "@mui/material/Button"
import Dialog from "@mui/material/Dialog"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import Stack from "@mui/material/Stack"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { roleLabels, type Account } from "./data/accounts"

type AccountForm = { role: UserRole; userId: string | null }

type AccountAddDilaogButtonProps = {
  accounts: Account[]
  disabled: boolean
  onAdd: () => void
}

export default function AccountAddDilaogButton({ accounts, disabled, onAdd }: AccountAddDilaogButtonProps) {
  const [open, setOpen] = useState(false)
  const { control, handleSubmit, reset } = useForm<AccountForm>({ defaultValues: { role: "viewer", userId: null } })
  const { trigger, isMutating } = useCreateUser()
  const configs: FormRowConfig<AccountForm>[] = [
    {
      fields: [
        {
          type: "text",
          name: "userId",
          label: "工號",
          rules: {
            validate: (value) =>
              !value?.trim()
                ? "請輸入工號。"
                : !accounts.some(({ user_id }) => user_id.toLowerCase() === value.trim().toLowerCase()) ||
                  "此工號已存在。",
          },
          required: true,
        },
      ],
    },
    {
      fields: [
        {
          type: "select",
          name: "role",
          label: "角色",
          options: Object.entries(roleLabels).map(([value, label]) => ({ value, label })),
        },
      ],
    },
  ]

  const addAccount = async ({ role, userId }: AccountForm) => {
    if (isMutating || !userId?.trim()) return
    try {
      await trigger({ role, user_id: userId.trim() })
      onAdd()
      setOpen(false)
    } catch {
      // AppProviders reports API errors.
    }
  }

  return (
    <>
      <Button
        color="primary"
        onClick={() => {
          reset({ role: "viewer", userId: null })
          setOpen(true)
        }}
        variant="contained"
        disabled={disabled}
        startIcon={<AddIcon />}
      >
        新增使用者
      </Button>
      {open ? (
        <Dialog
          open
          onClose={() => !isMutating && setOpen(false)}
        >
          <DialogTitle>新增使用者</DialogTitle>
          <DialogContent>
            <Stack
              gap={2}
              component="form"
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
                  onClick={() => setOpen(false)}
                >
                  取消
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  loading={isMutating}
                  onClick={handleSubmit(addAccount)}
                >
                  新增
                </Button>
              </Stack>
            </Stack>
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  )
}
