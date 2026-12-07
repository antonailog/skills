// 本地写死的文档条目和 AI 回答，代替 Algolia 索引和 Agent Studio 接口
export type HitType = "lvl0" | "lvl1" | "lvl2" | "lvl3" | "content";

export type DocHit = {
  objectID: string;
  url: string;
  type: HitType;
  hierarchy: { lvl0: string; lvl1: string; lvl2?: string; lvl3?: string };
  content?: string;
};

const BASE = "https://docsearch.algolia.com/docs/";

export const DOC_HITS: DocHit[] = [
  { objectID: "gs-1", url: BASE + "docsearch", type: "lvl1", hierarchy: { lvl0: "Getting started", lvl1: "What is DocSearch?" } },
  {
    objectID: "gs-2",
    url: BASE + "docsearch#installation",
    type: "lvl2",
    hierarchy: { lvl0: "Getting started", lvl1: "What is DocSearch?", lvl2: "Installation" },
  },
  {
    objectID: "gs-3",
    url: BASE + "docsearch#install-with-npm",
    type: "content",
    hierarchy: { lvl0: "Getting started", lvl1: "What is DocSearch?", lvl2: "Installation" },
    content: "Install the @docsearch/react package and its CSS with npm, yarn or pnpm.",
  },
  { objectID: "gs-4", url: BASE + "quick-start", type: "lvl1", hierarchy: { lvl0: "Getting started", lvl1: "Quick start" } },
  { objectID: "api-1", url: BASE + "api", type: "lvl1", hierarchy: { lvl0: "API Reference", lvl1: "DocSearch component" } },
  {
    objectID: "api-2",
    url: BASE + "api#appid",
    type: "lvl2",
    hierarchy: { lvl0: "API Reference", lvl1: "DocSearch component", lvl2: "appId" },
  },
  {
    objectID: "api-3",
    url: BASE + "api#indices",
    type: "lvl2",
    hierarchy: { lvl0: "API Reference", lvl1: "DocSearch component", lvl2: "indices" },
  },
  {
    objectID: "api-4",
    url: BASE + "api#askai",
    type: "lvl2",
    hierarchy: { lvl0: "API Reference", lvl1: "DocSearch component", lvl2: "askAi" },
  },
  { objectID: "api-5", url: BASE + "keyboard-shortcuts", type: "lvl1", hierarchy: { lvl0: "API Reference", lvl1: "Keyboard shortcuts" } },
  { objectID: "ai-1", url: BASE + "v4/askai", type: "lvl1", hierarchy: { lvl0: "Ask AI", lvl1: "Configure Ask AI" } },
  {
    objectID: "ai-2",
    url: BASE + "v4/askai#suggested-questions",
    type: "lvl2",
    hierarchy: { lvl0: "Ask AI", lvl1: "Configure Ask AI", lvl2: "Suggested questions" },
  },
  {
    objectID: "ai-3",
    url: BASE + "v4/askai#conversation-memory",
    type: "content",
    hierarchy: { lvl0: "Ask AI", lvl1: "Configure Ask AI", lvl2: "Conversation memory" },
    content: "Enable memory so the assistant can reuse context from earlier questions in the same conversation.",
  },
  { objectID: "st-1", url: BASE + "styling", type: "lvl1", hierarchy: { lvl0: "Styling", lvl1: "Theming with CSS variables" } },
  {
    objectID: "st-2",
    url: BASE + "styling#dark-mode",
    type: "lvl2",
    hierarchy: { lvl0: "Styling", lvl1: "Theming with CSS variables", lvl2: "Dark mode" },
  },
];

export const SUGGESTED_QUESTIONS = [
  { objectID: "q1", question: "How do I install DocSearch?" },
  { objectID: "q2", question: "How do I enable Ask AI?" },
  { objectID: "q3", question: "Can I customize the modal colors?" },
];

export const PROMPT_SUGGESTIONS = ["How do I add suggested questions?", "Does Ask AI support dark mode?"];

export const MOCK_ANSWER = `To add **Ask AI** to your DocSearch modal, pass an \`askAi\` option with your Agent Studio assistant ID:

\`\`\`tsx
<DocSearch
  appId="YOUR_APP_ID"
  apiKey="YOUR_SEARCH_API_KEY"
  indices={['docs']}
  askAi="YOUR_ASSISTANT_ID"
/>
\`\`\`

Once enabled, the search box shows an **Ask AI** entry at the top of the results. Selecting it opens a conversation in the same modal:

- Answers stream in as they are generated.
- Every answer lists the pages it used as sources.
- You can rate an answer, copy it, or start a new conversation at any time.

See [Configure Ask AI](https://docsearch.algolia.com/docs/v4/askai) and [DocSearch component](https://docsearch.algolia.com/docs/api) for all options.`;
