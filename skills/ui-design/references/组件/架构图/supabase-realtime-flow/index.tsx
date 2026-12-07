// 来源：https://supabase.com/ui/docs/nextjs/realtime-flow （Supabase UI，supabase/supabase，Apache-2.0）
// 移植：保留官方 useRealtimeFlow 的 Yjs Y.Doc / Y.Map CRDT 同步与 Awareness 架构，将远程 Supabase Realtime 频道替换为内存总线 + BroadcastChannel 本地同步器（无需后端密钥），默认以左右双 Peer 画布直观演示实时多人协作拖拽、连线、离线编辑合并与断线重试状态。
import * as React from "react";
import "@xyflow/react/dist/style.css";
import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  type Edge,
  type Node,
} from "@xyflow/react";
import {
  Plus,
  RefreshCw,
  Users,
  Wifi,
  WifiOff,
  AlertTriangle,
} from "lucide-react";

import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { useRealtimeFlow } from "./use-realtime-flow";
import { RealtimeFlowOverlay } from "./realtime-flow-overlay";
import "./realtime-flow.css";

const INITIAL_NODES: Node[] = [
  {
    id: "supa-1",
    position: { x: 40, y: 80 },
    data: { label: "Auth · JWT" },
  },
  {
    id: "supa-2",
    position: { x: 240, y: 40 },
    data: { label: "Edge Function" },
  },
  {
    id: "supa-3",
    position: { x: 240, y: 165 },
    data: { label: "Realtime Broadcast" },
  },
  {
    id: "supa-4",
    position: { x: 455, y: 100 },
    data: { label: "Postgres + RLS" },
  },
];

const INITIAL_EDGES: Edge[] = [
  { id: "e-1-2", source: "supa-1", target: "supa-2", animated: true },
  { id: "e-1-3", source: "supa-1", target: "supa-3" },
  { id: "e-2-4", source: "supa-2", target: "supa-4" },
  { id: "e-3-4", source: "supa-3", target: "supa-4", animated: true },
];

function RealtimeFlowPeer({
  channel,
  peerName,
  peerColor,
  offline = false,
  simulateError = false,
  onClearError,
  onSyncBytes,
  addTrigger,
}: {
  channel: string;
  peerName: string;
  peerColor: string;
  offline?: boolean;
  simulateError?: boolean;
  onClearError?: () => void;
  onSyncBytes?: (bytes: number) => void;
  addTrigger?: number;
}) {
  const {
    nodes,
    edges,
    synced,
    syncError,
    peers,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setNodes,
  } = useRealtimeFlow({
    channel,
    initialNodes: INITIAL_NODES,
    initialEdges: INITIAL_EDGES,
    offline,
    simulateError,
    peerName,
    peerColor,
    onSyncBytes,
  });

  const lastTriggerRef = React.useRef(addTrigger ?? 0);
  React.useEffect(() => {
    if (addTrigger && addTrigger !== lastTriggerRef.current && synced) {
      lastTriggerRef.current = addTrigger;
      const idx = nodes.length + 1;
      setNodes((prev) => [
        ...prev,
        {
          id: `supa-node-${Date.now().toString(36)}`,
          position: {
            x: 110 + ((idx * 70) % 340),
            y: 230 + ((idx * 35) % 80),
          },
          data: { label: `Service #${idx}` },
        },
      ]);
    }
  }, [addTrigger, nodes.length, setNodes, synced]);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      {/* Peer sub-header */}
      <div className="flex items-center justify-between border-b bg-muted/30 px-3 py-1.5 text-[11px]">
        <div className="flex items-center gap-2">
          <span
            className="inline-block size-2 rounded-full"
            style={{ backgroundColor: peerColor }}
          />
          <span className="font-medium text-foreground">{peerName}</span>
          <span className="font-mono text-[10px] text-muted-foreground">
            #{channel}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {offline ? (
            <Badge
              variant="outline"
              className="h-5 gap-1 border-amber-500/40 bg-amber-500/10 px-1.5 text-[10px] text-amber-600 dark:text-amber-400"
            >
              <WifiOff className="size-2.5" />
              Offline (CRDT queued)
            </Badge>
          ) : synced ? (
            <Badge
              variant="outline"
              className="h-5 gap-1 border-emerald-500/40 bg-emerald-500/10 px-1.5 text-[10px] text-emerald-600 dark:text-emerald-400"
            >
              <Wifi className="size-2.5" />
              Synced · {peers.length || 1} online
            </Badge>
          ) : (
            <Badge variant="outline" className="h-5 px-1.5 text-[10px]">
              Connecting
            </Badge>
          )}
        </div>
      </div>

      {/* Flow Canvas */}
      <div className="relative flex-1 w-full">
        <ReactFlow
          nodes={synced ? nodes : []}
          edges={synced ? edges : []}
          onNodesChange={synced ? onNodesChange : undefined}
          onEdgesChange={synced ? onEdgesChange : undefined}
          onConnect={synced ? onConnect : undefined}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.45}
          maxZoom={1.7}
        >
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
          <Controls showInteractive={false} />
        </ReactFlow>

        {!synced && !syncError && <RealtimeFlowOverlay status="syncing" />}
        {!synced && syncError && (
          <RealtimeFlowOverlay
            status="error"
            message={syncError}
            onRetry={onClearError}
          />
        )}
      </div>
    </div>
  );
}

const VIEW_TABS = [
  { key: "split", label: "Split Multiplayer (2 Peers)" },
  { key: "single", label: "Single Canvas" },
] as const;

type ViewMode = (typeof VIEW_TABS)[number]["key"];

export default function SupabaseRealtimeFlowDemo() {
  const [viewMode, setViewMode] = React.useState<ViewMode>("split");
  const [channelEpoch, setChannelEpoch] = React.useState(1);
  const [peerBOffline, setPeerBOffline] = React.useState(false);
  const [peerBError, setPeerBError] = React.useState(false);
  const [syncCount, setSyncCount] = React.useState(0);
  const [totalBytes, setTotalBytes] = React.useState(0);
  const [addTrigger, setAddTrigger] = React.useState(0);

  const channel = `arch-room-${channelEpoch}`;

  const handleSyncBytes = React.useCallback((bytes: number) => {
    setSyncCount((c) => c + 1);
    setTotalBytes((b) => b + bytes);
  }, []);

  const handleReset = () => {
    setPeerBOffline(false);
    setPeerBError(false);
    setSyncCount(0);
    setTotalBytes(0);
    setChannelEpoch((e) => e + 1);
  };

  return (
    <div className="supabase-realtime-flow-frame relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-card/80 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-tight">
            <Users className="size-3.5 text-emerald-500" />
            Supabase Realtime Flow
          </span>
          <Badge variant="secondary" className="font-mono text-[11px] font-normal">
            Yjs CRDT · {syncCount} ops ({totalBytes} B)
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <VariantTabs
            items={VIEW_TABS}
            value={viewMode}
            onChange={setViewMode}
            className="scale-90 origin-right"
          />
          <Button
            size="sm"
            variant="outline"
            className="h-7 gap-1 text-xs"
            onClick={() => setAddTrigger((t) => t + 1)}
          >
            <Plus className="size-3.5" />
            Add Node
          </Button>
          {viewMode === "split" && (
            <>
              <Button
                size="sm"
                variant={peerBOffline ? "secondary" : "outline"}
                className="h-7 gap-1 text-xs"
                onClick={() => setPeerBOffline((v) => !v)}
              >
                {peerBOffline ? (
                  <>
                    <Wifi className="size-3.5 text-emerald-500" />
                    Reconnect Peer B
                  </>
                ) : (
                  <>
                    <WifiOff className="size-3.5 text-amber-500" />
                    Disconnect Peer B
                  </>
                )}
              </Button>
              <Button
                size="sm"
                variant={peerBError ? "destructive" : "outline"}
                className="h-7 gap-1 text-xs"
                onClick={() => setPeerBError((v) => !v)}
              >
                <AlertTriangle className="size-3.5" />
                {peerBError ? "Clear Error" : "Error State"}
              </Button>
            </>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="h-7 gap-1 text-xs"
            onClick={handleReset}
          >
            <RefreshCw className="size-3.5" />
            New Room
          </Button>
        </div>
      </div>

      {/* Split or Single Yjs Peer Canvases */}
      <div
        className={cn(
          "grid flex-1 min-h-0",
          viewMode === "split" ? "grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x" : "grid-cols-1",
        )}
      >
        <ReactFlowProvider key={`peer-a-${channel}`}>
          <RealtimeFlowPeer
            channel={channel}
            peerName="Peer A (Alice)"
            peerColor="#10b981"
            onSyncBytes={handleSyncBytes}
            addTrigger={addTrigger}
          />
        </ReactFlowProvider>

        {viewMode === "split" && (
          <ReactFlowProvider key={`peer-b-${channel}-${peerBError ? "err" : "ok"}`}>
            <RealtimeFlowPeer
              channel={channel}
              peerName="Peer B (Bob)"
              peerColor="#3b82f6"
              offline={peerBOffline}
              simulateError={peerBError}
              onClearError={() => setPeerBError(false)}
            />
          </ReactFlowProvider>
        )}
      </div>
    </div>
  );
}
