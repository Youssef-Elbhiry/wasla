import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  acceptDriverBooking,
  completeDriverBooking,
  getAvailableDriverBookings,
  getDriverTrips,
  uploadDriverImage
} from "@/features/driver/api/driver.api";
import type { AcceptDriverBookingRequest } from "@/features/driver/api/driver.types";

export const availableDriverBookingsQueryKey = [
  "driver",
  "available-bookings"
] as const;
export const driverTripsQueryKey = ["driver", "trips"] as const;

export function useAvailableDriverBookings() {
  return useQuery({
    queryKey: availableDriverBookingsQueryKey,
    queryFn: getAvailableDriverBookings,
    refetchInterval: 15_000,
    refetchOnWindowFocus: true
  });
}

export function useDriverTrips() {
  return useQuery({
    queryKey: driverTripsQueryKey,
    queryFn: getDriverTrips,
    refetchInterval: 15_000,
    refetchOnWindowFocus: true
  });
}

export function useAcceptDriverBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      bookingId,
      request
    }: {
      bookingId: string;
      request: AcceptDriverBookingRequest;
    }) => acceptDriverBooking(bookingId, request),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: availableDriverBookingsQueryKey
        }),
        queryClient.invalidateQueries({ queryKey: driverTripsQueryKey })
      ]);
    },
    onError: async () => {
      await queryClient.invalidateQueries({
        queryKey: availableDriverBookingsQueryKey
      });
    }
  });
}

export function useCompleteDriverBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: completeDriverBooking,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: availableDriverBookingsQueryKey
        }),
        queryClient.invalidateQueries({ queryKey: driverTripsQueryKey })
      ]);
    }
  });
}

export function useUploadDriverImage(
  onProgress: (progress: number) => void
) {
  return useMutation({
    mutationFn: (image: File) => uploadDriverImage(image, onProgress)
  });
}
