// Source: https://shadcnspace.com/components/card (registry: https://shadcnspace.com/r/card-25.json) | License: MIT
// Adapted for candidate preview: added local shadcn Card/CardContent primitive, preserved real <audio> playback with graceful fallback to the component's built-in simulated playhead timer if external audio fails to load or is blocked.
import MusicCardStack from "./music-card-stack";

export default function MusicCardStackDemo() {
  return <MusicCardStack />;
}
