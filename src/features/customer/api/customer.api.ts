import { apiClient } from "@/lib/api-client";
import type {
  CreateBookingRequest,
  CustomerBooking,
  RatingRequest
} from "@/features/customer/api/customer.types";

export async function createCustomerBooking(request: CreateBookingRequest) {
  await apiClient.post("/bookings", request);
}

export async function getCustomerBookings() {
  const response = await apiClient.get<CustomerBooking[]>("/bookings/mine");
  return response.data;
}

export async function cancelCustomerBooking(
  bookingId: string,
  reason: string
) {
  const response = await apiClient.post<{ message: string }>(
    `/bookings/${encodeURIComponent(bookingId)}/cancel`,
    { reason }
  );
  return response.data;
}

export async function rateCustomerBooking(
  bookingId: string,
  request: RatingRequest
) {
  const response = await apiClient.post(
    `/bookings/${encodeURIComponent(bookingId)}/rating`,
    request
  );
  return response.data;
}

export async function sendCustomerFeedback(message: string) {
  await apiClient.post("/feedback", { message });
}
