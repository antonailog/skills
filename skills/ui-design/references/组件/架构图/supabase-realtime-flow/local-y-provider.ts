import * as Y from "yjs";
import { Awareness, applyAwarenessUpdate, encodeAwarenessUpdate } from "y-protocols/awareness";

type ChannelListener = (msg: ChannelMessage) => void;

type ChannelMessage =
  | { type: "sync-update"; senderId: number; update: number[] }
  | { type: "sync-request"; senderId: number }
  | { type: "awareness"; senderId: number; update: number[] };

// In-memory pub/sub per channel so side-by-side peers sync immediately in the same page,
// mirrored to BroadcastChannel when available for cross-tab collaboration.
const channelRooms = new Map<string, Set<ChannelListener>>();

function joinRoom(channel: string, listener: ChannelListener) {
  let set = channelRooms.get(channel);
  if (!set) {
    set = new Set();
    channelRooms.set(channel, set);
  }
  set.add(listener);
  return () => {
    set?.delete(listener);
    if (set && set.size === 0) channelRooms.delete(channel);
  };
}

function broadcastRoom(channel: string, msg: ChannelMessage, bc: BroadcastChannel | null) {
  const set = channelRooms.get(channel);
  if (set) {
    for (const listener of set) {
      listener(msg);
    }
  }
  try {
    bc?.postMessage(msg);
  } catch {
    // ignore closed channel
  }
}

type ProviderEvent = "connect" | "message" | "error";

/**
 * Drop-in local CRDT transport mirroring @supabase-labs/y-supabase's SupabaseProvider event API.
 * Uses genuine Yjs binary updates (Y.encodeStateAsUpdate / Y.applyUpdate) and y-protocols Awareness.
 */
export class LocalYjsProvider {
  public readonly doc: Y.Doc;
  public readonly channel: string;
  public readonly awareness: Awareness;
  private readonly listeners = new Map<ProviderEvent, Set<(payload?: unknown) => void>>();
  private readonly bc: BroadcastChannel | null;
  private readonly leaveRoom: () => void;
  private connected = false;
  private offline = false;
  private destroyed = false;
  private connectTimer: ReturnType<typeof setTimeout> | null = null;
  private onBytesCallback?: (bytes: number) => void;

  constructor(
    channel: string,
    doc: Y.Doc,
    options: {
      offline?: boolean;
      simulateError?: boolean;
      peerName?: string;
      peerColor?: string;
      onBytes?: (bytes: number) => void;
    } = {},
  ) {
    this.channel = channel;
    this.doc = doc;
    this.offline = Boolean(options.offline);
    this.onBytesCallback = options.onBytes;
    this.awareness = new Awareness(doc);

    if (options.peerName) {
      this.awareness.setLocalStateField("user", {
        name: options.peerName,
        color: options.peerColor ?? "#10b981",
      });
    }

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        bc = new BroadcastChannel(`supabase-realtime-flow:${channel}`);
        bc.onmessage = (ev) => this.handleIncoming(ev.data as ChannelMessage);
      } catch {
        bc = null;
      }
    }
    this.bc = bc;
    this.leaveRoom = joinRoom(channel, (msg) => this.handleIncoming(msg));

    this.doc.on("update", this.handleDocUpdate);
    this.awareness.on("update", this.handleAwarenessUpdate);

    this.connectTimer = setTimeout(() => {
      if (this.destroyed) return;
      if (options.simulateError) {
        this.emit("error", new Error("Realtime channel rejected: simulated network fault"));
        return;
      }
      this.connected = true;
      this.emit("connect");
      if (!this.offline) {
        this.requestSync();
      }
    }, 180);
  }

  on(event: ProviderEvent, cb: (payload?: unknown) => void) {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(cb);
  }

  private emit(event: ProviderEvent, payload?: unknown) {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const cb of set) cb(payload);
  }

  private notifyBytes(bytes: number) {
    if (!this.onBytesCallback) return;
    queueMicrotask(() => {
      if (!this.destroyed) {
        this.onBytesCallback?.(bytes);
      }
    });
  }

  setOffline(offline: boolean) {
    const wasOffline = this.offline;
    this.offline = offline;
    if (wasOffline && !offline && this.connected && !this.destroyed) {
      // Re-sync full CRDT state both ways on reconnect
      const stateUpdate = Y.encodeStateAsUpdate(this.doc);
      this.notifyBytes(stateUpdate.byteLength);
      broadcastRoom(
        this.channel,
        {
          type: "sync-update",
          senderId: this.doc.clientID,
          update: Array.from(stateUpdate),
        },
        this.bc,
      );
      this.requestSync();
    }
  }

  private requestSync() {
    broadcastRoom(
      this.channel,
      { type: "sync-request", senderId: this.doc.clientID },
      this.bc,
    );
  }

  private handleDocUpdate = (update: Uint8Array, origin: unknown) => {
    if (origin === "remote" || this.offline || this.destroyed) return;
    this.notifyBytes(update.byteLength);
    broadcastRoom(
      this.channel,
      {
        type: "sync-update",
        senderId: this.doc.clientID,
        update: Array.from(update),
      },
      this.bc,
    );
  };

  private handleAwarenessUpdate = (
    { added, updated, removed }: { added: number[]; updated: number[]; removed: number[] },
    origin: unknown,
  ) => {
    if (origin === "remote" || this.offline || this.destroyed) return;
    const changed = added.concat(updated, removed);
    const encoded = encodeAwarenessUpdate(this.awareness, changed);
    broadcastRoom(
      this.channel,
      {
        type: "awareness",
        senderId: this.doc.clientID,
        update: Array.from(encoded),
      },
      this.bc,
    );
  };

  private handleIncoming(msg: ChannelMessage) {
    if (!msg || msg.senderId === this.doc.clientID || this.offline || this.destroyed) return;
    if (msg.type === "sync-update") {
      const bytes = new Uint8Array(msg.update);
      Y.applyUpdate(this.doc, bytes, "remote");
      this.emit("message", bytes);
    } else if (msg.type === "sync-request") {
      const stateUpdate = Y.encodeStateAsUpdate(this.doc);
      if (stateUpdate.byteLength > 2) {
        broadcastRoom(
          this.channel,
          {
            type: "sync-update",
            senderId: this.doc.clientID,
            update: Array.from(stateUpdate),
          },
          this.bc,
        );
      }
      const aw = encodeAwarenessUpdate(this.awareness, [this.doc.clientID]);
      broadcastRoom(
        this.channel,
        {
          type: "awareness",
          senderId: this.doc.clientID,
          update: Array.from(aw),
        },
        this.bc,
      );
    } else if (msg.type === "awareness") {
      applyAwarenessUpdate(this.awareness, new Uint8Array(msg.update), "remote");
    }
  }

  destroy() {
    this.destroyed = true;
    if (this.connectTimer) clearTimeout(this.connectTimer);
    this.doc.off("update", this.handleDocUpdate);
    this.awareness.off("update", this.handleAwarenessUpdate);
    this.awareness.destroy();
    this.leaveRoom();
    try {
      this.bc?.close();
    } catch {
      // ignore
    }
  }
}
