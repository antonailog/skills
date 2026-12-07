import {
  type Edge,
  type Node,
  type Connection,
  type NodeChangeset,
  type EdgeChangeset,
  addEdge,
} from "@xyflow/react";
import { useCallback, useEffect, useRef, useState } from "react";
import * as Y from "yjs";

import { LocalYjsProvider } from "./local-y-provider";

type UseRealtimeFlowOptions = {
  channel: string;
  initialNodes?: Node[];
  initialEdges?: Edge[];
  offline?: boolean;
  simulateError?: boolean;
  peerName?: string;
  peerColor?: string;
  onSyncBytes?: (bytes: number) => void;
};

type SetStateAction<T> = T | ((prev: T) => T);

const INITIAL_SYNC_MS = 220;

export function useRealtimeFlow({
  channel,
  initialNodes = [],
  initialEdges = [],
  offline = false,
  simulateError = false,
  peerName,
  peerColor,
  onSyncBytes,
}: UseRealtimeFlowOptions) {
  const [nodes, setNodesState] = useState<Node[]>([]);
  const [edges, setEdgesState] = useState<Edge[]>([]);
  const [synced, setSynced] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [peers, setPeers] = useState<{ name: string; color: string }[]>([]);

  const docRef = useRef<Y.Doc | null>(null);
  const providerRef = useRef<LocalYjsProvider | null>(null);
  const syncedRef = useRef(false);
  const initialNodesRef = useRef(initialNodes);
  const initialEdgesRef = useRef(initialEdges);
  const onSyncBytesRef = useRef(onSyncBytes);
  onSyncBytesRef.current = onSyncBytes;

  useEffect(() => {
    providerRef.current?.setOffline(offline);
  }, [offline]);

  useEffect(() => {
    const doc = new Y.Doc();
    const yNodes = doc.getMap<string>("nodes");
    const yEdges = doc.getMap<string>("edges");
    const initialNodesForChannel = initialNodesRef.current;
    const initialEdgesForChannel = initialEdgesRef.current;
    let initialSyncTimer: ReturnType<typeof setTimeout> | null = null;
    let hasRemoteActivity = false;

    const provider = new LocalYjsProvider(channel, doc, {
      offline,
      simulateError,
      peerName,
      peerColor,
      onBytes: (b) => onSyncBytesRef.current?.(b),
    });

    const syncNodesFromYjs = () => {
      const parsed: Node[] = [];
      yNodes.forEach((value) => {
        try {
          parsed.push(JSON.parse(value));
        } catch {
          // skip malformed
        }
      });
      setNodesState(parsed);
    };

    const syncEdgesFromYjs = () => {
      const parsed: Edge[] = [];
      yEdges.forEach((value) => {
        try {
          parsed.push(JSON.parse(value));
        } catch {
          // skip malformed
        }
      });
      setEdgesState(parsed);
    };

    const refreshPeers = () => {
      const list: { name: string; color: string }[] = [];
      provider.awareness.getStates().forEach((st) => {
        if (st && typeof st.user === "object" && st.user) {
          list.push(st.user as { name: string; color: string });
        }
      });
      setPeers(list);
    };

    const clearInitialSyncTimer = () => {
      if (initialSyncTimer) {
        clearTimeout(initialSyncTimer);
        initialSyncTimer = null;
      }
    };

    const seedInitialState = () => {
      if (yNodes.size === 0 && initialNodesForChannel.length > 0) {
        doc.transact(() => {
          for (const node of initialNodesForChannel) {
            yNodes.set(node.id, JSON.stringify(node));
          }
        }, "local");
      }

      if (yEdges.size === 0 && initialEdgesForChannel.length > 0) {
        doc.transact(() => {
          for (const edge of initialEdgesForChannel) {
            yEdges.set(edge.id, JSON.stringify(edge));
          }
        }, "local");
      }
    };

    const nodesObserver = (event: Y.YMapEvent<string>) => {
      if (event.transaction.origin === "local") return;
      hasRemoteActivity = true;
      syncNodesFromYjs();
    };

    const edgesObserver = (event: Y.YMapEvent<string>) => {
      if (event.transaction.origin === "local") return;
      hasRemoteActivity = true;
      syncEdgesFromYjs();
    };

    yNodes.observe(nodesObserver);
    yEdges.observe(edgesObserver);
    provider.awareness.on("change", refreshPeers);
    refreshPeers();

    const markSynced = (shouldSeed = false) => {
      if (syncedRef.current) return;
      clearInitialSyncTimer();
      setSyncError(null);
      syncedRef.current = true;

      if (shouldSeed && !hasRemoteActivity) {
        seedInitialState();
      }

      syncNodesFromYjs();
      syncEdgesFromYjs();
      setSynced(true);
    };

    provider.on("connect", () => {
      setSyncError(null);
      clearInitialSyncTimer();
      initialSyncTimer = setTimeout(() => {
        markSynced(true);
      }, INITIAL_SYNC_MS);
    });

    provider.on("message", () => {
      hasRemoteActivity = true;
      markSynced(false);
    });

    provider.on("error", (err) => {
      clearInitialSyncTimer();
      if (syncedRef.current) return;
      const msg = err instanceof Error ? err.message : "Failed to sync flow";
      setSyncError(msg);
    });

    docRef.current = doc;
    providerRef.current = provider;

    return () => {
      clearInitialSyncTimer();
      yNodes.unobserve(nodesObserver);
      yEdges.unobserve(edgesObserver);
      provider.awareness.off("change", refreshPeers);
      provider.destroy();
      doc.destroy();
      docRef.current = null;
      providerRef.current = null;
      syncedRef.current = false;
      setSynced(false);
      setSyncError(null);
    };
  }, [channel, simulateError, peerName, peerColor]);

  const syncNodesToYjs = useCallback((updated: Node[]) => {
    const doc = docRef.current;
    if (!doc || !syncedRef.current) return;

    const yNodes = doc.getMap<string>("nodes");
    doc.transact(() => {
      const newIds = new Set(updated.map((n) => n.id));
      for (const key of Array.from(yNodes.keys())) {
        if (!newIds.has(key)) yNodes.delete(key);
      }
      for (const node of updated) {
        yNodes.set(node.id, JSON.stringify(node));
      }
    }, "local");
  }, []);

  const syncEdgesToYjs = useCallback((updated: Edge[]) => {
    const doc = docRef.current;
    if (!doc || !syncedRef.current) return;

    const yEdges = doc.getMap<string>("edges");
    doc.transact(() => {
      const newIds = new Set(updated.map((e) => e.id));
      for (const key of Array.from(yEdges.keys())) {
        if (!newIds.has(key)) yEdges.delete(key);
      }
      for (const edge of updated) {
        yEdges.set(edge.id, JSON.stringify(edge));
      }
    }, "local");
  }, []);

  const setNodes = useCallback(
    (nodesOrUpdater: SetStateAction<Node[]>) => {
      setNodesState((current) => {
        const updated =
          typeof nodesOrUpdater === "function"
            ? nodesOrUpdater(current)
            : nodesOrUpdater;
        syncNodesToYjs(updated);
        return updated;
      });
    },
    [syncNodesToYjs],
  );

  const setEdges = useCallback(
    (edgesOrUpdater: SetStateAction<Edge[]>) => {
      setEdgesState((current) => {
        const updated =
          typeof edgesOrUpdater === "function"
            ? edgesOrUpdater(current)
            : edgesOrUpdater;
        syncEdgesToYjs(updated);
        return updated;
      });
    },
    [syncEdgesToYjs],
  );

  const onNodesChange = useCallback((changes: NodeChangeset<Node>) => {
    setNodesState((currentNodes) => {
      const updated = changes.applyTo(currentNodes);

      const doc = docRef.current;
      if (!doc || !syncedRef.current) return updated;

      const yNodes = doc.getMap<string>("nodes");
      doc.transact(() => {
        for (const change of changes.toArray()) {
          if (change.type === "remove") {
            yNodes.delete(change.id);
          } else if (change.type === "add") {
            yNodes.set(change.item.id, JSON.stringify(change.item));
          } else if ("id" in change) {
            const node = updated.find((n) => n.id === change.id);
            if (node) {
              yNodes.set(node.id, JSON.stringify(node));
            }
          }
        }
      }, "local");

      return updated;
    });
  }, []);

  const onEdgesChange = useCallback((changes: EdgeChangeset<Edge>) => {
    setEdgesState((currentEdges) => {
      const updated = changes.applyTo(currentEdges);

      const doc = docRef.current;
      if (!doc || !syncedRef.current) return updated;

      const yEdges = doc.getMap<string>("edges");
      doc.transact(() => {
        for (const change of changes.toArray()) {
          if (change.type === "remove") {
            yEdges.delete(change.id);
          } else if (change.type === "add") {
            yEdges.set(change.item.id, JSON.stringify(change.item));
          } else if ("id" in change) {
            const edge = updated.find((e) => e.id === change.id);
            if (edge) {
              yEdges.set(edge.id, JSON.stringify(edge));
            }
          }
        }
      }, "local");

      return updated;
    });
  }, []);

  const onConnect = useCallback((connection: Connection) => {
    setEdgesState((currentEdges) => {
      const updated = addEdge(connection, currentEdges);

      const doc = docRef.current;
      if (!doc || !syncedRef.current) return updated;

      const yEdges = doc.getMap<string>("edges");
      const newEdge = updated.find(
        (e) => !currentEdges.some((ce) => ce.id === e.id),
      );

      if (newEdge) {
        doc.transact(() => {
          yEdges.set(newEdge.id, JSON.stringify(newEdge));
        }, "local");
      }

      return updated;
    });
  }, []);

  return {
    nodes,
    edges,
    synced,
    syncError,
    peers,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setNodes,
    setEdges,
  };
}
