import FormFields, { type FormRowConfig } from "@app/components/FormFields/FormFields"
import Button from "@mui/material/Button"
import Dialog from "@mui/material/Dialog"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import Stack from "@mui/material/Stack"
import { useForm } from "react-hook-form"
import { roleLabels, type Account, type AccountRole } from "./data/accounts.mock"

type AccountForm = {
  userId: string
  role: AccountRole
}

type AddAccountDialogProps = {
  accounts: Account[]
  onClose: () => void
  onAdd: (account: Account) => void
}

export default function AddAccountDialog({ accounts, onClose, onAdd }: AddAccountDialogProps) {
  const { control, handleSubmit } = useForm<AccountForm>({
    defaultValues: { userId: "", role: "viewer" },
  })
  const configs: FormRowConfig<AccountForm>[] = [
    {
      fields: [
        {
          type: "text",
          name: "userId",
          label: "工號",
          required: true,
          rules: {
            validate: (value) =>
              !value.trim()
                ? "請輸入工號。"
                : !accounts.some(({ user }) => user.user_id.toLowerCase() === value.trim().toLowerCase()) ||
                  "此工號已存在。",
          },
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

  const addAccount = (values: AccountForm) => {
    onAdd({
      user: {
        user_id: values.userId.trim(),
        name: "",
        email: "",
        department: "",
        title: "",
      },
      role: values.role,
      houseSectionIds: [],
      projectIds: [],
    })
  }

  return (
    <Dialog
      open
      fullWidth
      maxWidth="sm"
      onClose={onClose}
    >
      <DialogTitle>新增使用者</DialogTitle>
      <DialogContent>
        <Stack
          gap={2}
          component="form"
        >
          <Stack gap={2}>
            <FormFields
              control={control}
              configs={configs}
            />
            <Stack
              gap={1}
              direction="row"
              justifyContent="flex-end"
            >
              <Button onClick={onClose}>取消</Button>
              <Button
                type="submit"
                variant="contained"
                onClick={handleSubmit(addAccount)}
              >
                新增
              </Button>
            </Stack>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  )
}
