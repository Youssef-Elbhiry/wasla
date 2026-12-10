export type BookingStatus = 1 | 2 | 3 | 4 | 5;

export interface CustomerDriver {
  id: string;
  name: string;
  phoneNumber: string;
  imageUrl: string | null;
  ratingAverage: number;
  ratingCount: number;
}

export interface CustomerBooking {
  id: string;
  status: BookingStatus;
  pickupAddress: string;
  destinationAddress: string;
  passengers: number;
  notes: string | null;
  createdAt: string;
  estimatedArrivalMinutes: number | null;
  driver: CustomerDriver | null;
}

export interface CreateBookingRequest {
  pickupAddress: string;
  destinationAddress: string;
  pickupLatitude: number;
  pickupLongitude: number;
  passengers: number;
  notes: string | null;
}

export interface RatingRequest {
  stars: number;
  comment?: string;
}
