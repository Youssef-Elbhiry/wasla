import { apiClient } from "@/lib/api-client";
import type {
  AcceptDriverBookingRequest,
  DriverActionResponse,
  DriverAvailableBooking,
  DriverTrip
} from "@/features/driver/api/driver.types";

export async function getAvailableDriverBookings() {
  const response = await apiClient.get<DriverAvailableBooking[]>("/bookings/pending");
  return response.data.sort(
    (first, second) =>
      new Date(second.createdAt).getTime() -
      new Date(first.createdAt).getTime()
  );
}

export async function getDriverTrips() {
  const response = await apiClient.get<DriverTrip[]>("/bookings/mine/driver");
  return response.data;
}

export async function acceptDriverBooking(
  bookingId: string,
  request: AcceptDriverBookingRequest
) {
  const response = await apiClient.post<DriverActionResponse>(
    `/bookings/${encodeURIComponent(bookingId)}/accept`,
    request
  );
  return response.data;
}

export async function completeDriverBooking(bookingId: string) {
  const response = await apiClient.post<DriverActionResponse>(
    `/bookings/${encodeURIComponent(bookingId)}/complete`
  );
  return response.data;
}

export async function uploadDriverImage(
  image: File,
  onProgress: (progress: number) => void
) {
  const formData = new FormData();
  formData.append("image", image);
  const response = await apiClient.post<string>("/drivers/me/image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (event) => {
      if (event.total) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    }
  });
  return response.data;
}
