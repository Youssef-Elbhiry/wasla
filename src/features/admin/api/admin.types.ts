export interface AdminDashboard {
  totalCustomers: number;
  totalDrivers: number;
  completedBookingsToday: number;
  completedBookingsTotal: number;
}

export interface AdminUser {
  id: string;
  name: string;
  phoneNumber: string;
  isBlocked: boolean;
  totalBookings?: number;
  completedBookings?: number;
  cancelledBookings?: number;
  ratingAverage?: number;
  ratingCount?: number;
}

export interface AdminPage<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
}

export interface AdminFeedback {
  id: string;
  message: string;
  createdAt: string;
  userName: string | null;
  phoneNumber: string | null;
}
