export interface Trip {
  _id: string;
  /** URL-safe unique identifier (e.g. BALI2024). Unique constraint enforced at DB level. */
  code: string;
  name: string;
  /** Duration string (e.g. "4 nights / 5 days"). */
  length: string;
  /** Departure date — ISO 8601 string over the wire. */
  start: Date;
  resort: string;
  /** Per-person price as a number (migrated from string). Use toLocaleString() for display. */
  perPerson: number;
  image: string;
  description: string;
}