"use client"

import PageHeader from "@(control)/components/PageHeader"
import HouseDomainHubs from "@(control)/house/components/HouseDomainHubs/HouseDomainHubs"
import HouseInsight from "@(control)/house/components/HouseInsight/HouseInsight"
import { domainHubs, insights } from "@(control)/house/data/house.mock"
import Box from "@mui/material/Box"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import HouseAiInfra from "./components/HouseAiInfra/HouseAiInfra"
import HousePillar from "./components/HousePillar/HousePillar"
import styles from "./page.module.css"

export default function HousePage() {
  return (
    <>
      <PageHeader>房子進度圖</PageHeader>
      <Box component="section">
        <Box
          className={styles.roof}
          sx={{
            color: "common.white",
            bgcolor: "primary.main",
          }}
        >
          <Typography variant="h3">UMC Agentic AI Transformation</Typography>
          <Typography variant="body2">洞察為本、AI 為擎，以數位員工實現</Typography>
          <Typography variant="body2">Learn Faster · Work Smarter · Execute Better</Typography>
        </Box>
        <Box className={styles.house}>
          <HousePillar kind="governance" />
          <Box
            className={styles.matrixScroll}
            tabIndex={0}
          >
            <Stack
              gap={0.5}
              className={styles.matrix}
            >
              <HouseInsight insights={insights} />
              <HouseDomainHubs domainHubs={domainHubs} />
              <HouseAiInfra />
            </Stack>
          </Box>
          <HousePillar kind="citizen" />
        </Box>
      </Box>
    </>
  )
}
