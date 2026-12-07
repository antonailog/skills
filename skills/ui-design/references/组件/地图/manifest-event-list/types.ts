export type EventSignal =
  | "going-fast"
  | "popular"
  | "just-added"
  | "sales-end-soon"
  | "few-tickets-left"
  | "canceled"
  | "ended"
  | "postponed";

export type VibeTag =
  | "All night"
  | "Beginner-friendly"
  | "Casual"
  | "Chill"
  | "Classic"
  | "Cocktails"
  | "Creative"
  | "Date night"
  | "Discover"
  | "Dressy"
  | "Educational"
  | "Exciting"
  | "Exclusive"
  | "Family-friendly"
  | "Fun"
  | "Hands-on"
  | "High energy"
  | "Immersive"
  | "Interactive"
  | "Intimate"
  | "Kids"
  | "Late night"
  | "Legendary"
  | "Outdoor"
  | "Premium"
  | "Relaxing"
  | "Scenic"
  | "Social"
  | "Sophisticated"
  | "Tasting"
  | "Underground"
  | "Upscale"
  | "Views"
  | "Wellness";

export interface Event {
  title?: string;
  category?: string;
  venue?: string;
  neighborhood?: string | null;
  city?: string;
  dateTime: string;
  priceRange?: string;
  image?: string;
  coordinates?: { lat: number; lng: number };
  vibeTags?: VibeTag[];
  vibeDescription?: string;
  aiSummary?: string;
  lineup?: string[];
  ticketTiers?: string[];
  eventSignal?: EventSignal;
  organizerRating?: number;
  reviewCount?: number;
  venueRating?: number;
  ageRestriction?: string | null;
  hasMultipleDates?: boolean;
  discount?: string;
}
