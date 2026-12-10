import { CalendarPlus, ClipboardList, House, UserRound } from "lucide-react";
import { RoleLayout } from "@/app/role-layouts/role-layout";

export function CustomerLayout() {
  return (
    <RoleLayout
      title="وصلة"
      navigation={[
        { label: "الرئيسية", to: "/home", icon: House },
        { label: "احجز", to: "/home/book", icon: CalendarPlus },
        { label: "حجوزاتي", to: "/home/bookings", icon: ClipboardList },
        { label: "حسابي", to: "/home/profile", icon: UserRound }
      ]}
    />
  );
}
