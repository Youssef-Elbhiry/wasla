import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { AdminLayout } from "@/app/role-layouts/admin-layout";
import { CustomerLayout } from "@/app/role-layouts/customer-layout";
import { DriverLayout } from "@/app/role-layouts/driver-layout";
import { ProtectedRoute } from "@/app/protected-route";
import { LoginPage } from "@/features/auth/pages/login-page";
import { RegisterPage } from "@/features/auth/pages/register-page";
import { AdminDashboardPage } from "@/features/admin/pages/admin-dashboard-page";
import { AdminUsersPage } from "@/features/admin/pages/admin-users-page";
import { AdminFeedbackPage } from "@/features/admin/pages/admin-feedback-page";
import { CustomerHomePage } from "@/features/customer/pages/customer-home-page";
import { CustomerBookPage } from "@/features/customer/pages/customer-book-page";
import { CustomerBookingsPage } from "@/features/customer/pages/customer-bookings-page";
import { CustomerProfilePage } from "@/features/customer/pages/customer-profile-page";
import { PublicHomePage } from "@/features/customer/pages/public-home-page";
import { DriverAvailablePage } from "@/features/driver/pages/driver-available-page";
import { DriverTripsPage } from "@/features/driver/pages/driver-trips-page";
import { DriverProfilePage } from "@/features/driver/pages/driver-profile-page";
import { NotFoundPage } from "@/features/shared/pages/not-found-page";

const router = createBrowserRouter([
  {
    path: "/",
    element: <PublicHomePage />
  },
  {
    path: "/login",
    element: <LoginPage />
  },
  {
    path: "/register",
    element: <RegisterPage />
  },
  {
    path: "/home",
    element: (
      <ProtectedRoute allowedRole="Customer">
        <CustomerLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <CustomerHomePage /> },
      { path: "book", element: <CustomerBookPage /> },
      { path: "bookings", element: <CustomerBookingsPage /> },
      { path: "profile", element: <CustomerProfilePage /> }
    ]
  },
  {
    path: "/driver",
    element: (
      <ProtectedRoute allowedRole="Driver">
        <DriverLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "available", element: <DriverAvailablePage /> },
      { path: "trips", element: <DriverTripsPage /> },
      { path: "profile", element: <DriverProfilePage /> },
      { index: true, element: <Navigate to="/driver/available" replace /> }
    ]
  },
  {
    path: "/admin",
    element: (
      <ProtectedRoute allowedRole="Admin">
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "dashboard", element: <AdminDashboardPage /> },
      { path: "drivers", element: <AdminUsersPage kind="drivers" /> },
      { path: "customers", element: <AdminUsersPage kind="customers" /> },
      { path: "feedback", element: <AdminFeedbackPage /> },
      { index: true, element: <Navigate to="/admin/dashboard" replace /> }
    ]
  },
  { path: "*", element: <NotFoundPage /> }
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
