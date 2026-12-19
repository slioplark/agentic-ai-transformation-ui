import MenuOpenIcon from "@mui/icons-material/MenuOpen"
import IconButton from "@mui/material/IconButton"
import Toolbar from "@mui/material/Toolbar"
import Typography from "@mui/material/Typography"
import styles from "./AppShell.module.css"

export default function Brand({ collapsed, onToggle }: { collapsed: boolean; onToggle?: () => void }) {
  return (
    <Toolbar className={styles.drawerHeader}>
      <Typography
        variant="h6"
        component="p"
        className={styles.brandName}
      >
        AGENTIC AI
        <br />
        TRANSFORMATION
      </Typography>
      {onToggle && (
        <IconButton
          className={styles.menuButton}
          onClick={onToggle}
        >
          <MenuOpenIcon sx={collapsed ? { transform: "scaleX(-1)" } : undefined} />
        </IconButton>
      )}
    </Toolbar>
  )
}
