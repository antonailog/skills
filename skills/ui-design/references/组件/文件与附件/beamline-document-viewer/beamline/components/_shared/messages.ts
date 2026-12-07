import type { MessageDefinitions } from "../../runtime/messages";
/** Built-in English copy for this helper only. */
export const english = {
  results: {
    one: "{count} result",
    other: "{count} results",
  },
  noMatch: "No match for {query}",
  fieldOver: "{count} over",
  fieldFull: "Limit reached",
  fieldLeft: "{count} left",
  foldMore: "{list} and {count} more",
  foldShow: "Show {count} more {noun}: {list}",
  statusLabel: "Checking",
} satisfies MessageDefinitions;
