import HouseDrawerCard from "@(control)/house/components/HouseDrawerCard/HouseDrawerCard"
import HouseInsightDrawerContent from "@(control)/house/components/HouseInsightDrawerContent/HouseInsightDrawerContent"
import { useForestViews } from "@(control)/components/ForestView/useForestViews"
import { domainHubs, type DomainHub, type Insight } from "@(control)/house/data/house.mock"
import Drawer from "@app/components/Drawer/Drawer"
import useDrawerStack from "@app/components/Drawer/useDrawerStack"
import HouseProjectDrawerContent from "@app/components/HouseProjectDrawerContent/HouseProjectDrawerContent"
import RankBarCompact from "@app/components/RankBar/RankBarCompact"
import StatusChip from "@app/components/StatusChip/StatusChip"
import TextButton from "@app/components/TextButton/TextButton"
import Box from "@mui/material/Box"
import Collapse from "@mui/material/Collapse"
import Skeleton from "@mui/material/Skeleton"
import Typography from "@mui/material/Typography"
import Link from "next/link"
import { useMemo, useState } from "react"
import pageStyles from "../../page.module.css"
import { targetRankBars } from "@(control)/house/data/target-rank-bars"
import styles from "./HouseInsight.module.css"

const rankLabels = ["Connected", "Optimized", "Transparent", "Proactive", "Agile"]
const loadingRankBars = ["first", "second", "third"] as const
const levelStatus = { 高: "success", 中: "warning", 低: "error" } as const

type InsightRanks = [number, number, number, number, number]

function InsightCard({
  ranks,
  insight,
  isLoading,
  onOpen,
}: {
  ranks: InsightRanks | undefined
  insight: Insight
  isLoading: boolean
  onOpen: (id: string) => void
}) {
  const rankBars = [
    {
      year: "2026",
      ranks: ranks ? Object.fromEntries(ranks.map((rank, index) => [`R${index + 1}`, rank])) : undefined,
    },
    ...targetRankBars,
  ]

  return (
    <HouseDrawerCard
      className={styles.card}
      onClick={() => onOpen(insight.id)}
    >
      <Typography variant="h6">
        {insight.name}{" "}
        <Typography
          color="text.secondary"
          variant="caption"
          component="span"
        >
          {insight.chineseName}
        </Typography>
      </Typography>
      <Box className={styles.rankBars}>
        {isLoading
          ? loadingRankBars.map((key) => (
              <Skeleton
                sx={{ height: "10px", borderRadius: "3px" }}
                key={key}
                variant="rounded"
              />
            ))
          : rankBars.map(({ year, ranks }) => (
              <RankBarCompact
                key={year}
                ranks={ranks}
              />
            ))}
      </Box>
      <Typography
        color="text.secondary"
        variant="caption"
      >
        Top tasks 需求滿足度
      </Typography>
      <Box className={styles.tasks}>
        {insight.tasks.map((task) => (
          <Box
            key={task.name}
            className={styles.task}
          >
            <Typography variant="caption">{task.name}</Typography>
            <StatusChip
              label={task.level}
              color={levelStatus[task.level]}
            />
          </Box>
        ))}
      </Box>
    </HouseDrawerCard>
  )
}

type Detail = { type: "insight"; insight: Insight; domainHub: DomainHub } | { type: "project"; projectId: string }

export default function HouseInsight({ insights }: { insights: Insight[] }) {
  const [expanded, setExpanded] = useState(true)
  const { data: forestViews, isLoading } = useForestViews()
  const ranksByInsight = useMemo(() => {
    const ranks = new Map<string, InsightRanks>()
    if (!forestViews) return ranks

    for (const insight of insights) {
      const view = forestViews.find((item) => (item.insight.name ?? "—") === insight.name)
      if (view) ranks.set(insight.id, view.currentRankCounts)
    }

    return ranks
  }, [insights, forestViews])
  const { drawer, contentKey, isOpen, navigation, open, push } = useDrawerStack<Detail>()
  const pushProject = (projectId: string) => push({ type: "project", projectId })
  const openInsight = (id: string) => {
    const insight = insights.find((item) => item.id === id)
    const domainHub = domainHubs.find((item) => item.id === id)
    if (insight && domainHub) {
      open({ type: "insight", insight, domainHub })
    }
  }
  return (
    <Box className={pageStyles.section}>
      <Box
        sx={{ bgcolor: "info.main", color: "common.white" }}
        className={pageStyles.heading}
        onClick={() => setExpanded((current) => !current)}
      >
        <Typography variant="h6">Insight Solutions with Rx Gating</Typography>
        <Typography variant="caption">
          {rankLabels.map((label, index) => `R${index + 1} ${label}`).join(" · ")} · R4.x
        </Typography>
      </Box>
      <Collapse
        in={expanded}
        timeout="auto"
      >
        <Box className={styles.grid}>
          <Box className={styles.infoPanel}>
            <Box className={styles.infoText}>
              <Typography variant="h6">Insight</Typography>
              <Typography variant="caption">Forest View R1→R5 能力數</Typography>
              <Typography variant="caption">Top tasks 是否滿足</Typography>
            </Box>
            <TextButton
              sx={{ alignSelf: "flex-end" }}
              href="/forest"
              component={Link}
            >
              Forest View →
            </TextButton>
          </Box>
          {insights.map((insight) => (
            <InsightCard
              key={insight.id}
              ranks={ranksByInsight.get(insight.id)}
              insight={insight}
              isLoading={isLoading}
              onOpen={openInsight}
            />
          ))}
        </Box>
      </Collapse>
      <Drawer
        open={isOpen}
        contentKey={contentKey}
        onClose={navigation.onClose}
      >
        {drawer?.type === "insight" ? (
          <HouseInsightDrawerContent
            insight={drawer.insight}
            domainHub={drawer.domainHub}
            navigation={navigation}
            onProject={pushProject}
          />
        ) : null}
        {drawer?.type === "project" ? (
          <HouseProjectDrawerContent
            projectId={drawer.projectId}
            navigation={navigation}
            onProject={pushProject}
          />
        ) : null}
      </Drawer>
    </Box>
  )
}
