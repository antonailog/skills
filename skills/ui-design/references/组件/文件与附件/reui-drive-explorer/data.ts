export type ReuiFileType =
  | "Folder"
  | "JSON"
  | "PDF"
  | "ZIP"
  | "MP4"
  | "ProRes"
  | "Keynote"
  | "SVG"
  | "PNG";

export interface ReuiOwner {
  name: string;
  initials: string;
  /** If true, renders subtle neutral initials circle (like Mira Stone "MS") */
  initialsOnly?: boolean;
  bg: string;
  skin: string;
  hair: string;
  shirt: string;
}

export interface ReuiDriveItem {
  id: string;
  name: string;
  parentId: string; // "root" or folder id
  type: ReuiFileType;
  sizeBytes: number;
  sizeLabel: string;
  itemCount?: number;
  owner: ReuiOwner;
  modified: string;
  modifiedRank: number; // smaller = more recent
  starred?: boolean;
  shared?: boolean;
  recent?: boolean;
  trashed?: boolean;
  suggestedFolder?: boolean;
  versions?: { version: string; date: string; by: string; note: string }[];
}

export const OWNERS: Record<string, ReuiOwner> = {
  theo: {
    name: "Theo Park",
    initials: "TP",
    bg: "#d4d8dc",
    skin: "#e5bba0",
    hair: "#2d2a26",
    shirt: "#475569",
  },
  kenji: {
    name: "Kenji Tan",
    initials: "KT",
    bg: "#262626",
    skin: "#d8a98a",
    hair: "#171717",
    shirt: "#1f2937",
  },
  priya: {
    name: "Priya Patel",
    initials: "PP",
    bg: "#e5e7eb",
    skin: "#c68b67",
    hair: "#1c1917",
    shirt: "#9f1239",
  },
  mira: {
    name: "Mira Stone",
    initials: "MS",
    initialsOnly: true,
    bg: "#f3f4f6",
    skin: "#e5c3a8",
    hair: "#3f3f46",
    shirt: "#52525b",
  },
  elijah: {
    name: "Elijah Morgan",
    initials: "EM",
    bg: "#cbd5e1",
    skin: "#9c6644",
    hair: "#1c1917",
    shirt: "#334155",
  },
  nora: {
    name: "Nora Vale",
    initials: "NV",
    bg: "#e2e8f0",
    skin: "#ecc5ab",
    hair: "#451a03",
    shirt: "#374151",
  },
  leo: {
    name: "Leo Grant",
    initials: "LG",
    bg: "#dbeafe",
    skin: "#e0b394",
    hair: "#292524",
    shirt: "#1e3a5f",
  },
  sana: {
    name: "Sana Qureshi",
    initials: "SQ",
    bg: "#c7d2fe",
    skin: "#c99272",
    hair: "#1e1b4b",
    shirt: "#312e81",
  },
};

export function makeAvatarSvg(owner: ReuiOwner): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <rect width="40" height="40" fill="${owner.bg}"/>
    <circle cx="20" cy="15.5" r="7" fill="${owner.skin}"/>
    <path d="M12.5 15c.5-5.5 4.2-8.2 7.5-8.2s7 2.7 7.5 8.2c-1.5-2.6-4-3.8-7.5-3.8S14 12.4 12.5 15z" fill="${owner.hair}"/>
    <path d="M8 38c1.6-7.5 6.3-11 12-11s10.4 3.5 12 11z" fill="${owner.shirt}"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const KB = 1024;
const MB = 1024 * KB;
const GB = 1024 * MB;

export const INITIAL_ITEMS: ReuiDriveItem[] = [
  // Root items (exact order & data from ReUI screenshots)
  {
    id: "folder-brand-library",
    name: "Brand Library",
    parentId: "root",
    type: "Folder",
    sizeBytes: 102.2 * MB,
    sizeLabel: "102.2 MB",
    itemCount: 8,
    owner: OWNERS.theo,
    modified: "Last week",
    modifiedRank: 7,
    suggestedFolder: true,
  },
  {
    id: "file-brand-tokens",
    name: "brand-tokens.json",
    parentId: "root",
    type: "JSON",
    sizeBytes: 64 * KB,
    sizeLabel: "64.0 KB",
    owner: OWNERS.kenji,
    modified: "Last week",
    modifiedRank: 8,
    recent: true,
    versions: [
      { version: "v3", date: "Last week", by: "Kenji Tan", note: "Added dark surface scale" },
      { version: "v2", date: "2 weeks ago", by: "Theo Park", note: "Updated radius tokens" },
      { version: "v1", date: "Last month", by: "Kenji Tan", note: "Initial token export" },
    ],
  },
  {
    id: "folder-client-deliverables",
    name: "Client Deliverables",
    parentId: "root",
    type: "Folder",
    sizeBytes: 482.2 * GB,
    sizeLabel: "482.2 GB",
    itemCount: 11,
    owner: OWNERS.priya,
    modified: "Yesterday",
    modifiedRank: 2,
    starred: true,
    suggestedFolder: true,
  },
  {
    id: "file-new-hire",
    name: "New Hire Onboarding.pdf",
    parentId: "root",
    type: "PDF",
    sizeBytes: 16 * MB,
    sizeLabel: "16.0 MB",
    owner: OWNERS.mira,
    modified: "3 weeks ago",
    modifiedRank: 21,
    shared: true,
    versions: [
      { version: "v2", date: "3 weeks ago", by: "Mira Stone", note: "Updated Q2 handbook links" },
      { version: "v1", date: "2 months ago", by: "Mira Stone", note: "Initial onboarding packet" },
    ],
  },
  {
    id: "file-partner-media",
    name: "Partner Media Kit.zip",
    parentId: "root",
    type: "ZIP",
    sizeBytes: 28 * GB,
    sizeLabel: "28.0 GB",
    owner: OWNERS.elijah,
    modified: "2 weeks ago",
    modifiedRank: 14,
    shared: true,
  },
  {
    id: "file-q3-plan",
    name: "Q3 Studio Plan.pdf",
    parentId: "root",
    type: "PDF",
    sizeBytes: 11 * MB,
    sizeLabel: "11.0 MB",
    owner: OWNERS.nora,
    modified: "Today",
    modifiedRank: 1,
    starred: true,
    recent: true,
    versions: [
      { version: "v4", date: "Today", by: "Nora Vale", note: "Finalized budget allocation" },
      { version: "v3", date: "3 days ago", by: "Priya Patel", note: "Added staffing notes" },
    ],
  },
  {
    id: "folder-spring-campaign",
    name: "Spring Campaign",
    parentId: "root",
    type: "Folder",
    sizeBytes: 988.2 * GB,
    sizeLabel: "988.2 GB",
    itemCount: 10,
    owner: OWNERS.leo,
    modified: "Today",
    modifiedRank: 1,
    starred: true,
    suggestedFolder: true,
  },
  {
    id: "folder-studio-operations",
    name: "Studio Operations",
    parentId: "root",
    type: "Folder",
    sizeBytes: 246 * GB,
    sizeLabel: "246.0 GB",
    itemCount: 4,
    owner: OWNERS.nora,
    modified: "2 days ago",
    modifiedRank: 3,
    suggestedFolder: true,
  },
  {
    id: "file-studio-reel",
    name: "Studio Reel 2026.mp4",
    parentId: "root",
    type: "MP4",
    sizeBytes: 64 * GB,
    sizeLabel: "64.0 GB",
    owner: OWNERS.leo,
    modified: "Today",
    modifiedRank: 1,
    recent: true,
  },

  // Subfolders under Client Deliverables
  {
    id: "folder-northwind",
    name: "Northwind Rebrand",
    parentId: "folder-client-deliverables",
    type: "Folder",
    sizeBytes: 480.6 * GB,
    sizeLabel: "480.6 GB",
    itemCount: 5,
    owner: OWNERS.priya,
    modified: "Yesterday",
    modifiedRank: 2,
  },
  {
    id: "folder-harbor-coffee",
    name: "Harbor Coffee",
    parentId: "folder-client-deliverables",
    type: "Folder",
    sizeBytes: 1.6 * GB,
    sizeLabel: "1.6 GB",
    itemCount: 3,
    owner: OWNERS.theo,
    modified: "4 days ago",
    modifiedRank: 4,
  },

  // Files inside Northwind Rebrand (exact data from live ReUI screenshot)
  {
    id: "file-nw-guidelines",
    name: "Brand Guidelines v4.pdf",
    parentId: "folder-northwind",
    type: "PDF",
    sizeBytes: 74 * MB,
    sizeLabel: "74.0 MB",
    owner: OWNERS.sana,
    modified: "3 days ago",
    modifiedRank: 3,
    recent: true,
  },
  {
    id: "file-nw-handoff",
    name: "Client Handoff.zip",
    parentId: "folder-northwind",
    type: "ZIP",
    sizeBytes: 12 * GB,
    sizeLabel: "12.0 GB",
    owner: OWNERS.priya,
    modified: "2 weeks ago",
    modifiedRank: 14,
  },
  {
    id: "file-nw-launch-film",
    name: "Launch Film Master.mov",
    parentId: "folder-northwind",
    type: "ProRes",
    sizeBytes: 468 * GB,
    sizeLabel: "468.0 GB",
    owner: OWNERS.leo,
    modified: "Last week",
    modifiedRank: 7,
    starred: true,
  },
  {
    id: "file-nw-deck",
    name: "Northwind Rebrand Deck.key",
    parentId: "folder-northwind",
    type: "Keynote",
    sizeBytes: 486 * MB,
    sizeLabel: "486.0 MB",
    owner: OWNERS.theo,
    modified: "Yesterday",
    modifiedRank: 2,
    starred: true,
    recent: true,
  },
  {
    id: "file-nw-lockup",
    name: "Primary Mark Lockup.svg",
    parentId: "folder-northwind",
    type: "SVG",
    sizeBytes: 318 * KB,
    sizeLabel: "318.0 KB",
    owner: OWNERS.theo,
    modified: "Last week",
    modifiedRank: 7,
  },

  // Files inside Harbor Coffee
  {
    id: "file-hc-packaging",
    name: "Roast Bag Dielines.pdf",
    parentId: "folder-harbor-coffee",
    type: "PDF",
    sizeBytes: 42 * MB,
    sizeLabel: "42.0 MB",
    owner: OWNERS.sana,
    modified: "4 days ago",
    modifiedRank: 4,
  },
  {
    id: "file-hc-emblem",
    name: "Harbor Crest.svg",
    parentId: "folder-harbor-coffee",
    type: "SVG",
    sizeBytes: 210 * KB,
    sizeLabel: "210.0 KB",
    owner: OWNERS.theo,
    modified: "Last week",
    modifiedRank: 8,
  },

  // Subfolder + files inside Brand Library
  {
    id: "folder-brand-logos",
    name: "Logo Lockups",
    parentId: "folder-brand-library",
    type: "Folder",
    sizeBytes: 24.4 * MB,
    sizeLabel: "24.4 MB",
    itemCount: 3,
    owner: OWNERS.theo,
    modified: "Last week",
    modifiedRank: 7,
  },
  {
    id: "file-bl-wordmark",
    name: "Studio Wordmark.svg",
    parentId: "folder-brand-library",
    type: "SVG",
    sizeBytes: 128 * KB,
    sizeLabel: "128.0 KB",
    owner: OWNERS.theo,
    modified: "Last week",
    modifiedRank: 7,
  },
  {
    id: "file-bl-spec",
    name: "Typography & Grid Spec.pdf",
    parentId: "folder-brand-library",
    type: "PDF",
    sizeBytes: 38.5 * MB,
    sizeLabel: "38.5 MB",
    owner: OWNERS.sana,
    modified: "2 weeks ago",
    modifiedRank: 15,
  },
  {
    id: "file-bl-wordmark-mono",
    name: "Wordmark Mono.svg",
    parentId: "folder-brand-logos",
    type: "SVG",
    sizeBytes: 96 * KB,
    sizeLabel: "96.0 KB",
    owner: OWNERS.theo,
    modified: "Last week",
    modifiedRank: 8,
  },

  // Subfolder + files inside Spring Campaign
  {
    id: "folder-spring-cuts",
    name: "Director Cuts",
    parentId: "folder-spring-campaign",
    type: "Folder",
    sizeBytes: 740 * GB,
    sizeLabel: "740.0 GB",
    itemCount: 2,
    owner: OWNERS.leo,
    modified: "Today",
    modifiedRank: 1,
  },
  {
    id: "file-sc-teaser",
    name: "Spring Teaser 30s.mp4",
    parentId: "folder-spring-campaign",
    type: "MP4",
    sizeBytes: 18.4 * GB,
    sizeLabel: "18.4 GB",
    owner: OWNERS.leo,
    modified: "Today",
    modifiedRank: 1,
    recent: true,
  },
  {
    id: "file-sc-storyboard",
    name: "Campaign Storyboard.pdf",
    parentId: "folder-spring-campaign",
    type: "PDF",
    sizeBytes: 24.8 * MB,
    sizeLabel: "24.8 MB",
    owner: OWNERS.nora,
    modified: "Yesterday",
    modifiedRank: 2,
  },
  {
    id: "file-sc-master",
    name: "Hero Cut Graded.mov",
    parentId: "folder-spring-cuts",
    type: "ProRes",
    sizeBytes: 512 * GB,
    sizeLabel: "512.0 GB",
    owner: OWNERS.leo,
    modified: "Today",
    modifiedRank: 1,
  },

  // Files inside Studio Operations
  {
    id: "file-ops-roster",
    name: "Q3 Production Schedule.pdf",
    parentId: "folder-studio-operations",
    type: "PDF",
    sizeBytes: 8.4 * MB,
    sizeLabel: "8.4 MB",
    owner: OWNERS.nora,
    modified: "2 days ago",
    modifiedRank: 3,
  },
  {
    id: "file-ops-archive",
    name: "Vendor Contracts 2026.zip",
    parentId: "folder-studio-operations",
    type: "ZIP",
    sizeBytes: 420 * MB,
    sizeLabel: "420.0 MB",
    owner: OWNERS.mira,
    modified: "Last week",
    modifiedRank: 9,
  },
];

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 ** 4) return `${(bytes / 1024 ** 4).toFixed(2)} TB`;
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}
