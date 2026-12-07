// Source: https://uipkge.dev/react/blocks/flashcard-study-deck/ | License: MIT
// Adapted for candidate preview: copied missing shadcn Card & Progress primitives locally, mapped undefined warning/info/success tokens to amber/blue/emerald palettes, and scoped keyboard shortcuts to the focused deck container instead of window.
import { FlashcardStudyDeck } from "./flashcard-study-deck";

export default function FlashcardStudyDeckDemo() {
  return (
    <div className="w-full">
      <FlashcardStudyDeck />
    </div>
  );
}
