import { REALTY_PREPARER } from "../utils/bookingRules.js";
import { getAvailabilityService } from "./appointmentService.js";
import { getRealtyAvailabilityService } from "./realtyAppointmentService.js";

/**
 * Load every active booking that blocks a preparer's slot.
 *
 * Realty requests live in their own MongoDB collection, so querying only the
 * tax collection would make realty slots look available after they were booked.
 */
export async function getBookingAvailability(date, preparer) {
  const { data: taxAppointments, error: taxError } =
    await getAvailabilityService(date, preparer);

  if (taxError) return { data: null, error: taxError };
  if (preparer !== REALTY_PREPARER) {
    return { data: taxAppointments ?? [], error: null };
  }

  const { data: realtyAppointments, error: realtyError } =
    await getRealtyAvailabilityService(date);

  if (realtyError) return { data: null, error: realtyError };

  return {
    data: [...(taxAppointments ?? []), ...(realtyAppointments ?? [])],
    error: null,
  };
}
