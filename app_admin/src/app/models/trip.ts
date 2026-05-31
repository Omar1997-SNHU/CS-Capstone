/**
 * @interface Trip
 * Mirrors the Mongoose TripSchema in app_api/models/travlr.js.
 */
export interface Trip {
  /** Assigned by MongoDB on creation. */
  _id: string;
  /** URL-safe identifier */
  code: string;
  /** Displayed in cards and page titles. */
  name: string;
  /** Duration string */
  length: string;
  /** Serialised string over the API. */
  start: Date;
  /** Resort or destination property name. */
  resort: string;
  /** Formatted currency string */
  perPerson: string;
  /** Filename relative to assets/images/. */
  image: string;
  /** Marketing copy shown in the trip card body. */
  description: string;
}