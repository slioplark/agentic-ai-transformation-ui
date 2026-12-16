"use client"

import FormFields, { type FormRowConfig } from "@app/components/FormFields/FormFields"
import type { UserRole } from "@lib/api/users"
import Button from "@mui/material/Button"
import Dialog from "@mui/material/Dialog"
import DialogContent from "@mui/material/DialogContent"
import DialogContentText from "@mui/material/DialogContentText"
import DialogTitle from "@mui/material/DialogTitle"
import Stack from "@mui/material/Stack"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { roleLabels, type Account } from "./data/accounts"

type RoleForm = { role: UserRole | null }

type AccountChangeRoleDialogButtonProps = {
  account: Account
  isMutating: boolean
  onSave: (userId: string, role: UserRole) => Promise<boolean>
}

export default function AccountChangeRoleDialogButton({
  account,
  isMutating,
  onSave,
}: AccountChangeRoleDialogButtonProps) {
  const [open, setOpen] = useState(false)
  const { control, handleSubmit, reset } = useForm<RoleForm>({ defaultValues: { role: null } })
  const configs: FormRowConfig<RoleForm>[] = [
    {
      fields: [
        {
          type: "select",
          name: "role",
          label: "角色",
          options: Object.entries(roleLabels).map(([value, label]) => ({ value, label })),
          required: true,
        },
      ],
    },
  ]

  const openDialog = () => {
    const currentRole = Object.keys(roleLabels).find((role) => role === account.role) as UserRole | undefined
    reset({ role: currentRole ?? null })
    setOpen(true)
  }

  const save = async ({ role }: RoleForm) => {
    if (role && !isMutating && (await onSave(account.user_id, role))) setOpen(false)
  }

  return (
    <>
      <Button
        size="small"
        color="primary"
        onClick={openDialog}
        variant="outlined"
      >
        變更角色
      </Button>
      {open ? (
        <Dialog
          open
          onClose={() => !isMutating && setOpen(false)}
        >
          <DialogTitle>變更角色</DialogTitle>
          <DialogContent>
            <Stack gap={2}>
              <DialogContentText>
                {account.name ? `${account.name}（${account.user_id}）` : account.user_id}
              </DialogContentText>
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
                  variant="contained"
                  loading={isMutating}
                  onClick={handleSubmit(save)}
                >
                  儲存
                </Button>
              </Stack>
            </Stack>
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  )
}
