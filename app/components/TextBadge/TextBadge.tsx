import type { ChipProps } from "@mui/material/Chip"
import Typography, { type TypographyProps } from "@mui/material/Typography"
import { styled } from "@mui/material/styles"
import type { ComponentType } from "react"

type TextBadgeProps = Omit<TypographyProps<"span">, "children" | "color" | "variant"> & {
  size?: "small" | "medium"
  label: string
  color?: Exclude<ChipProps["color"], "default" | undefined>
  variant?: ChipProps["variant"]
}

const TypographyWithoutVariant = Typography as unknown as ComponentType<Omit<TypographyProps<"span">, "variant">>

const StyledTypography = styled(TypographyWithoutVariant, {
  shouldForwardProp: (prop) => prop !== "size" && prop !== "color" && prop !== "variant",
})<Pick<TextBadgeProps, "size" | "color" | "variant"> & { component?: "span" }>(({
  size = "medium",
  theme,
  color,
  variant = "filled",
}) => {
  const { palette } = theme
  const paletteColor = color ? palette[color] : undefined
  const outlined = variant === "outlined"
  const sizeStyles = {
    small: { fontSize: "10px" },
    medium: theme.typography.body2,
  }

  return {
    ...sizeStyles[size],
    width: "fit-content",
    padding: "0 4px",
    borderRadius: "4px",
    color: (outlined ? paletteColor?.main : paletteColor?.contrastText) ?? palette.text.primary,
    border: outlined ? `1px solid ${paletteColor?.main ?? palette.divider}` : undefined,
    backgroundColor: outlined ? "transparent" : (paletteColor?.main ?? palette.action.selected),
  }
})

export default function TextBadge({ size, label, color, variant, ...props }: TextBadgeProps) {
  return (
    <StyledTypography
      {...props}
      size={size}
      color={color}
      variant={variant}
      component="span"
    >
      {label}
    </StyledTypography>
  )
}
