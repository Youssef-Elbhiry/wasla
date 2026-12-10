export type DriverBookingStatus = 1 | 2 | 3 | 4 | 5;

export interface DriverAvailableBooking {
  id: string;
  pickupAddress: string;
  destinationAddress: string;
  pickupLatitude: number;
  pickupLongitude: number;
  passengers: number;
  notes: string | null;
  createdAt: string;
  customerName: string;
}

export interface DriverTrip extends Omit<DriverAvailableBooking, "customerName"> {
  status: DriverBookingStatus;
  acceptedAt: string | null;
  arrivedAt: string | null;
  cancelledAt: string | null;
  estimatedArrivalMinutes: number | null;
  customer: {
    name: string;
    phoneNumber: string;
  };
}

export interface AcceptDriverBookingRequest {
  estimatedArrivalMinutes: number;
}

export interface DriverActionResponse {
  message: string;
  bookingId?: string;
}
