"use client"

import {
  createForestNode,
  deleteForestNode,
  getForestNode,
  getForestNodes,
  updateForestNode,
  type ForestNode,
  type ForestNodeCreate,
  type ForestNodeUpdate,
} from "@lib/api/forest-nodes"
import useSWR, { useSWRConfig } from "swr"
import useSWRMutation from "swr/mutation"

const path = "/api/forest/nodes"

type SaveForestNode =
  { mode: "create"; payload: ForestNodeCreate } | { mode: "edit"; nodeId: string; payload: ForestNodeUpdate }

export function useForestNodes() {
  return useSWR(path, getForestNodes, { revalidateOnFocus: false })
}

export function useForestNode(nodeId: string | null) {
  return useSWR(nodeId === null ? null : `${path}/${encodeURIComponent(nodeId)}`, () => getForestNode(nodeId ?? ""), {
    revalidateOnFocus: false,
  })
}

export function useSaveForestNode() {
  const { mutate } = useSWRConfig()

  return useSWRMutation<ForestNode, Error, typeof path, SaveForestNode, ForestNode[] | undefined>(
    path,
    (_key, { arg }: { arg: SaveForestNode }) =>
      arg.mode === "create" ? createForestNode(arg.payload) : updateForestNode(arg.nodeId, arg.payload),
    {
      populateCache: (saved: ForestNode, nodes: ForestNode[] | undefined) => {
        if (!nodes) return nodes
        return nodes.some((node) => node.node_id === saved.node_id)
          ? nodes.map((node) => (node.node_id === saved.node_id ? saved : node))
          : [...nodes, saved]
      },
      revalidate: true,
      onSuccess: (saved) => {
        void mutate(`${path}/${encodeURIComponent(saved.node_id)}`, saved, { revalidate: false })
      },
    },
  )
}

export function useDeleteForestNode() {
  const { mutate } = useSWRConfig()

  return useSWRMutation<string, Error, typeof path, string, ForestNode[] | undefined>(
    path,
    async (_key, { arg }: { arg: string }) => {
      await deleteForestNode(arg)
      return arg
    },
    {
      populateCache: (nodeId: string, nodes: ForestNode[] | undefined) =>
        nodes?.filter((node) => node.node_id !== nodeId),
      revalidate: true,
      onSuccess: (nodeId) => {
        void mutate(`${path}/${encodeURIComponent(nodeId)}`, undefined, { revalidate: false })
      },
    },
  )
}
