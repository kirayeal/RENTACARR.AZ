// The owner's number in the forms a listing page needs: shown, hidden, tel: and WhatsApp links.
// Shared by the contact card, the phone action bar and the full-screen viewer.
import { formatPhone } from "../../../shared/phone.js";
import type { Listing } from "../../lib/types";

export function useContact(listing: Listing, message: string) {
  const digits = listing.demo ? "" : listing.phone.replace(/\D/g, "");
  const phone = formatPhone(listing.phone);
  return {
    available: Boolean(digits),
    phone,
    /** "+994 50 123 •• ••" until the visitor asks for the number. */
    masked: phone.replace(/\d{2} \d{2}$/, "•• ••"),
    tel: digits ? `tel:+${digits}` : null,
    whatsapp: digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null,
  };
}
