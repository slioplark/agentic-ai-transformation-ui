"use client"

import FormFields, { type FormRowConfig } from "@app/components/FormFields/FormFields"
import { useSignIn } from "@lib/hooks/use-sign-in"
import { sessionCacheKey, setSessionUser } from "@lib/session-storage"
import VisibilityOff from "@mui/icons-material/VisibilityOffOutlined"
import Visibility from "@mui/icons-material/VisibilityOutlined"
import Button from "@mui/material/Button"
import IconButton from "@mui/material/IconButton"
import InputAdornment from "@mui/material/InputAdornment"
import Stack from "@mui/material/Stack"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { useSWRConfig } from "swr"

type LoginFormValues = {
  username: string | null
  password: string | null
}

export default function LoginForm() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)

  const { control, handleSubmit } = useForm<LoginFormValues>({
    defaultValues: { username: null, password: null },
  })
  const { mutate } = useSWRConfig()
  const { isMutating, trigger } = useSignIn()

  async function handleSignIn({ username, password }: LoginFormValues) {
    if (isMutating || !username || !password) return
    try {
      const response = await trigger({ username, password })
      const sessionUser = setSessionUser(response.user, response.session_token)
      await mutate(sessionCacheKey, sessionUser, { revalidate: false })
      router.replace("/")
    } catch {
      // AppProviders reports failed sign-in attempts.
    }
  }

  const configs: FormRowConfig<LoginFormValues>[] = [
    {
      fields: [
        {
          type: "text",
          name: "username",
          label: "帳號",
          required: true,
        },
      ],
    },
    {
      fields: [
        {
          type: showPassword ? "text" : "password",
          name: "password",
          label: "密碼",
          required: true,
          slotProps: {
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    edge="end"
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          },
        },
      ],
    },
  ]

  return (
    <Stack
      gap={2}
      component="form"
    >
      <FormFields
        control={control}
        configs={configs}
      />
      <Button
        sx={{ height: "56px", mt: 2 }}
        type="submit"
        variant="contained"
        loading={isMutating}
        onClick={handleSubmit(handleSignIn)}
      >
        登入
      </Button>
    </Stack>
  )
}
