"use client"

import {
  createForestProject,
  deleteForestProject,
  getForestProject,
  getForestProjects,
  updateForestProject,
  type ForestProject,
  type ForestProjectCreate,
  type ForestProjectUpdate,
} from "@lib/api/forest-projects"
import useSWR, { useSWRConfig } from "swr"
import useSWRMutation from "swr/mutation"

const path = "/api/forest/projects"

type SaveForestProject =
  { mode: "create"; payload: ForestProjectCreate } | { mode: "edit"; projectId: string; payload: ForestProjectUpdate }

export function useForestProjects() {
  return useSWR(path, getForestProjects, { revalidateOnFocus: false })
}

export function useForestProject(projectId: string | null) {
  return useSWR(
    projectId === null ? null : `${path}/${encodeURIComponent(projectId)}`,
    () => getForestProject(projectId ?? ""),
    {
      revalidateOnFocus: false,
    },
  )
}

export function useSaveForestProject() {
  const { mutate } = useSWRConfig()

  return useSWRMutation<ForestProject, Error, typeof path, SaveForestProject, ForestProject[] | undefined>(
    path,
    (_key, { arg }: { arg: SaveForestProject }) =>
      arg.mode === "create" ? createForestProject(arg.payload) : updateForestProject(arg.projectId, arg.payload),
    {
      populateCache: (saved: ForestProject, projects: ForestProject[] | undefined) => {
        if (!projects) return projects
        return projects.some((project) => project.project_id === saved.project_id)
          ? projects.map((project) => (project.project_id === saved.project_id ? saved : project))
          : [...projects, saved]
      },
      revalidate: true,
      onSuccess: (saved) => {
        void mutate(`${path}/${encodeURIComponent(saved.project_id)}`, saved, { revalidate: false })
      },
    },
  )
}

export function useDeleteForestProject() {
  const { mutate } = useSWRConfig()

  return useSWRMutation<string, Error, typeof path, string, ForestProject[] | undefined>(
    path,
    async (_key, { arg }: { arg: string }) => {
      await deleteForestProject(arg)
      return arg
    },
    {
      populateCache: (projectId: string, projects: ForestProject[] | undefined) =>
        projects?.filter((project) => project.project_id !== projectId),
      revalidate: true,
      onSuccess: (projectId) => {
        void mutate(`${path}/${encodeURIComponent(projectId)}`, undefined, { revalidate: false })
      },
    },
  )
}
