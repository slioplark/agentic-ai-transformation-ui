"use client"

import { useForestNodes } from "@lib/hooks/use-forest-nodes"
import { useForestProjects } from "@lib/hooks/use-forest-projects"
import { useMemo } from "react"
import { buildForestViews } from "./forestViewUtils"

export function useForestViews() {
  const nodes = useForestNodes()
  const projects = useForestProjects()

  const data = useMemo(
    () => (nodes.data && projects.data ? buildForestViews(nodes.data, projects.data) : undefined),
    [nodes.data, projects.data],
  )

  return {
    data,
    error: nodes.error ?? projects.error,
    isLoading: nodes.isLoading || projects.isLoading,
  }
}
