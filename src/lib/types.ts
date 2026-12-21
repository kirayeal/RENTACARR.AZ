// The shapes the API returns (docs/API.md describes them for the mobile app too).

export type Promotion = "standard" | "vip" | "premium";
export type ListingStatus = "active" | "paused" | "pending";
export type OwnerKind = "company" | "person";

export interface ListingDetails {
  brand: string;
  model: string;
  name: string;
  year: number;
  /** Daily price; for a monthly listing, its daily share (monthly ÷ 30) used for sorting. */
  price: number;
  /** "month": the listing is priced per month (monthlyPrice). Old listings have no period: per day. */
  period?: "day" | "month";
  /** Not offered any more; old listings may still carry it. */
  monthlyPrice: number | null;
  city: string;
  type: string;
  fuel: string;
  transmission: string;
  seats: number;
  deposit: number | null;
  mileage: number | null;
  minAge: number | null;
  experience: number | null;
  description: string;
  terms: string;
  /** Body colour, one of COLORS (shared/catalog.js); empty or missing when not given. */
  color?: string;
  /** Items from EQUIPMENT (shared/catalog.js). */
  equipment?: string[];
  image: string;
  images: string[];
}

export interface Listing extends ListingDetails {
  id: string;
  ownerId: string;
  owner: string;
  phone: string;
  company: boolean;
  vip: boolean;
  promotion: Promotion;
  paused: boolean;
  status: ListingStatus;
  createdAt: string | null;
  demo: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  isAdmin: boolean;
}

export interface Profile {
  name: string;
  phone: string;
  kind: OwnerKind;
  complete: boolean;
}

export interface Owner {
  id: string;
  name: string;
  phone: string;
  kind: OwnerKind;
  expectedEmail: string | null;
  accountId: string | null;
}

export interface Workspace {
  owners: Owner[];
  cars: Listing[];
  pending: Listing[];
}
