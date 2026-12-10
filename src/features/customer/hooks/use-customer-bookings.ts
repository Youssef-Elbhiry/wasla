import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelCustomerBooking,
  createCustomerBooking,
  getCustomerBookings,
  rateCustomerBooking,
  sendCustomerFeedback
} from "@/features/customer/api/customer.api";
import type {
  CreateBookingRequest,
  RatingRequest
} from "@/features/customer/api/customer.types";

export const customerBookingsQueryKey = ["customer", "bookings"] as const;

export function useCustomerBookings() {
  return useQuery({
    queryKey: customerBookingsQueryKey,
    queryFn: getCustomerBookings,
    retry: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false
  });
}

export function useCreateCustomerBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CreateBookingRequest) =>
      createCustomerBooking(request),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: customerBookingsQueryKey })
  });
}

export function useCancelCustomerBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, reason }: { bookingId: string; reason: string }) =>
      cancelCustomerBooking(bookingId, reason),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: customerBookingsQueryKey })
  });
}

export function useRateCustomerBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      bookingId,
      request
    }: {
      bookingId: string;
      request: RatingRequest;
    }) => rateCustomerBooking(bookingId, request),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: customerBookingsQueryKey })
  });
}

export function useSendCustomerFeedback() {
  return useMutation({ mutationFn: sendCustomerFeedback });
}
