export type ParticipantType =
  | "external"
  | "frontend"
  | "backend"
  | "security"
  | "database"
  | "messagebus"
  | "cloud";

export type MessageVariant =
  | "default"
  | "emphasis"
  | "security"
  | "return"
  | "dashed";

export type VisualPreset = "classic" | "signal-flow" | "blueprint" | "editorial";

export interface SequenceParticipant {
  id: string;
  type: ParticipantType;
  label: string;
  sublabel?: string;
}

export interface SequenceSegment {
  from: number;
  to: number;
  label: string;
}

export interface SequenceMessage {
  id: string;
  from: string;
  to: string;
  y: number;
  label: string;
  variant: MessageVariant;
  payload?: Record<string, unknown>;
}

export interface SequenceActivation {
  participant: string;
  from: number;
  to: number;
  type: ParticipantType;
}

export interface SequenceCard {
  dot: "emerald" | "rose" | "orange" | "cyan";
  title: string;
  items: string[];
}

export interface SequenceDiagramSpec {
  id: string;
  title: string;
  subtitle: string;
  viewBox: [number, number];
  defaultPreset: VisualPreset;
  defaultRoute?: [string, string];
  quickRoutes: { label: string; from: string; to: string }[];
  participants: SequenceParticipant[];
  segments: SequenceSegment[];
  messages: SequenceMessage[];
  activations: SequenceActivation[];
  cards: SequenceCard[];
}

export const CACHE_MISS_SEQUENCE: SequenceDiagramSpec = {
  id: "cache-miss",
  title: "Cache Miss Request Sequence",
  subtitle: "Web App → API → Auth/Redis/Postgres end-to-end call chain with async trace emission",
  viewBox: [1080, 580],
  defaultPreset: "classic",
  defaultRoute: ["web", "db"],
  quickRoutes: [
    { label: "#route=web~db", from: "web", to: "db" },
    { label: "#route=api~auth", from: "api", to: "auth" },
    { label: "#route=api~redis", from: "api", to: "redis" },
    { label: "#route=user~trace", from: "user", to: "trace" },
  ],
  participants: [
    { id: "user", type: "external", label: "User", sublabel: "browser session" },
    { id: "web", type: "frontend", label: "Web App", sublabel: "React UI" },
    { id: "api", type: "backend", label: "API", sublabel: "request handler" },
    { id: "auth", type: "security", label: "Auth", sublabel: "JWT verify" },
    { id: "redis", type: "database", label: "Redis", sublabel: "cache" },
    { id: "db", type: "database", label: "Postgres", sublabel: "source of truth" },
    { id: "trace", type: "messagebus", label: "Trace", sublabel: "async event" },
  ],
  segments: [
    { from: 150, to: 250, label: "Request" },
    { from: 260, to: 370, label: "Fallback" },
    { from: 380, to: 480, label: "Response + trace" },
  ],
  messages: [
    { id: "open-page", from: "user", to: "web", y: 160, label: "open page", variant: "default", payload: { route: "/dashboard", cache: "stale-while-revalidate" } },
    { id: "dashboard-request", from: "web", to: "api", y: 185, label: "GET /dashboard", variant: "emphasis", payload: { method: "GET", path: "/v1/dashboard", auth: "Bearer eyJ..." } },
    { id: "verify-jwt", from: "api", to: "auth", y: 210, label: "verify JWT", variant: "security", payload: { kid: "key-2026-q4", aud: "api.archify.si" } },
    { id: "auth-claims", from: "auth", to: "api", y: 238, label: "claims ok", variant: "return", payload: { sub: "usr_841", org: "acme", scope: "read:metrics" } },
    { id: "cache-read", from: "api", to: "redis", y: 270, label: "read cache", variant: "default", payload: { cmd: "GET", key: "dash:usr_841:v2" } },
    { id: "cache-miss", from: "redis", to: "api", y: 298, label: "miss", variant: "return", payload: { hit: false, latencyMs: 1.4 } },
    { id: "profile-query", from: "api", to: "db", y: 330, label: "query profile + metrics", variant: "emphasis", payload: { sql: "SELECT profile, metrics FROM accounts WHERE id=$1", timeoutMs: 2500 } },
    { id: "profile-rows", from: "db", to: "api", y: 358, label: "rows", variant: "return", payload: { rows: 14, latencyMs: 28.6 } },
    { id: "cache-write", from: "api", to: "redis", y: 390, label: "set cache", variant: "dashed", payload: { cmd: "SETEX", ttlSec: 300 } },
    { id: "trace-emit", from: "api", to: "trace", y: 418, label: "emit trace", variant: "dashed", payload: { traceId: "4bf92f3577b34da6", spanCount: 6 } },
    { id: "dashboard-response", from: "api", to: "web", y: 443, label: "200 JSON", variant: "return", payload: { status: 200, bytes: 4820, cacheStatus: "MISS" } },
    { id: "page-render", from: "web", to: "user", y: 468, label: "render", variant: "return", payload: { fcpMs: 142, hydrated: true } },
  ],
  activations: [
    { participant: "web", from: 180, to: 474, type: "frontend" },
    { participant: "api", from: 185, to: 450, type: "backend" },
    { participant: "auth", from: 205, to: 244, type: "security" },
    { participant: "redis", from: 265, to: 304, type: "database" },
    { participant: "db", from: 325, to: 364, type: "database" },
    { participant: "trace", from: 413, to: 449, type: "messagebus" },
  ],
  cards: [
    {
      dot: "emerald",
      title: "Happy Path",
      items: [
        "The main request is Web App -> API -> data source -> response",
        "Return messages are quieter than forward calls",
        "Activation bars make ownership duration visible",
      ],
    },
    {
      dot: "rose",
      title: "Policy + Fallback",
      items: [
        "JWT verification is colored as a security interaction",
        "Cache miss is visible without overpowering the main path",
        "Database access only appears after cache fallback",
      ],
    },
    {
      dot: "orange",
      title: "Async Trace",
      items: [
        "Trace emission is dashed and secondary",
        "It does not block the response path",
        "The diagram separates user-facing latency from observability",
      ],
    },
  ],
};

export const ASYNC_JOB_SEQUENCE: SequenceDiagramSpec = {
  id: "async-job",
  title: "Async Job Roundtrip",
  subtitle: "202 Accepted queue handoff, bounded timeout retry, durable store persistence, and webhook + poll reconciliation",
  viewBox: [960, 880],
  defaultPreset: "signal-flow",
  defaultRoute: ["client", "store"],
  quickRoutes: [
    { label: "#route=client~store", from: "client", to: "store" },
    { label: "#route=queue~provider", from: "queue", to: "provider" },
    { label: "#route=worker~notify", from: "worker", to: "notify" },
  ],
  participants: [
    { id: "client", type: "external", label: "Client", sublabel: "mobile app" },
    { id: "api", type: "backend", label: "Jobs API", sublabel: "request edge" },
    { id: "queue", type: "messagebus", label: "Queue", sublabel: "durable work" },
    { id: "worker", type: "backend", label: "Worker", sublabel: "background" },
    { id: "provider", type: "cloud", label: "Provider", sublabel: "external API" },
    { id: "store", type: "database", label: "Job Store", sublabel: "source of truth" },
    { id: "notify", type: "messagebus", label: "Notifier", sublabel: "webhook" },
  ],
  segments: [
    { from: 150, to: 288, label: "Accept" },
    { from: 306, to: 538, label: "Background work" },
    { from: 554, to: 790, label: "Notify + reconcile" },
  ],
  messages: [
    { id: "post-jobs", from: "client", to: "api", y: 180, label: "POST /jobs", variant: "emphasis", payload: { type: "invoice.render", idempotencyKey: "req_019" } },
    { id: "enqueue-job", from: "api", to: "queue", y: 222, label: "enqueue job", variant: "emphasis", payload: { topic: "jobs.render", jobId: "job_7f2a" } },
    { id: "ack-202", from: "api", to: "client", y: 264, label: "202 + job id", variant: "return", payload: { status: 202, jobId: "job_7f2a" } },
    { id: "deliver", from: "queue", to: "worker", y: 326, label: "deliver", variant: "emphasis", payload: { attempt: 1, leaseSec: 30 } },
    { id: "perform-work", from: "worker", to: "provider", y: 368, label: "perform work", variant: "default", payload: { endpoint: "https://provider.api/v2/render" } },
    { id: "provider-res", from: "provider", to: "worker", y: 410, label: "result / timeout", variant: "return", payload: { ok: true, durationMs: 1420 } },
    { id: "retry-queue", from: "worker", to: "queue", y: 452, label: "retry if timeout", variant: "dashed", payload: { backoff: "exponential", maxAttempts: 3 } },
    { id: "persist-state", from: "worker", to: "store", y: 494, label: "persist final state", variant: "emphasis", payload: { jobId: "job_7f2a", state: "completed" } },
    { id: "emit-completed", from: "worker", to: "notify", y: 566, label: "job.completed", variant: "dashed", payload: { event: "job.completed", jobId: "job_7f2a" } },
    { id: "signed-webhook", from: "notify", to: "client", y: 608, label: "signed webhook", variant: "dashed", payload: { header: "X-Signature-256: sha256=..." } },
    { id: "poll-status", from: "client", to: "api", y: 650, label: "GET /jobs/:id", variant: "default", payload: { path: "/jobs/job_7f2a" } },
    { id: "read-status", from: "api", to: "store", y: 692, label: "read status", variant: "default", payload: { key: "job_7f2a" } },
    { id: "store-done", from: "store", to: "api", y: 734, label: "completed", variant: "return", payload: { state: "completed", artifactUrl: "s3://..." } },
    { id: "final-200", from: "api", to: "client", y: 776, label: "200 final result", variant: "return", payload: { status: 200, state: "completed" } },
  ],
  activations: [
    { participant: "api", from: 174, to: 272, type: "backend" },
    { participant: "queue", from: 216, to: 334, type: "messagebus" },
    { participant: "worker", from: 320, to: 574, type: "backend" },
    { participant: "provider", from: 362, to: 416, type: "cloud" },
    { participant: "store", from: 488, to: 742, type: "database" },
    { participant: "notify", from: 560, to: 616, type: "messagebus" },
    { participant: "api", from: 644, to: 784, type: "backend" },
  ],
  cards: [
    {
      dot: "cyan",
      title: "Fast Acknowledgement",
      items: [
        "The caller receives a durable job id before work begins",
        "Queue ownership is visible in the acceptance contract",
        "The original connection does not wait for provider latency",
      ],
    },
    {
      dot: "orange",
      title: "Bounded Recovery",
      items: [
        "Timeouts re-enter the queue with a retry policy",
        "Final state is persisted before notification",
        "The job store remains the source of truth",
      ],
    },
    {
      dot: "emerald",
      title: "Two Observation Paths",
      items: [
        "A signed webhook announces completion",
        "Status polling is a fallback, not a second workflow",
        "Both paths converge on the same final state",
      ],
    },
  ],
};
