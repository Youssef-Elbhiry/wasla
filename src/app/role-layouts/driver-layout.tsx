import { ClipboardList, MapPinned, UserRound } from "lucide-react";
import { RoleLayout } from "@/app/role-layouts/role-layout";

export function DriverLayout() {
  return (
    <RoleLayout
      title="وصلة"
      navigation={[
        { label: "الحجوزات المتاحة", to: "/driver/available", icon: MapPinned },
        { label: "رحلاتي", to: "/driver/trips", icon: ClipboardList },
        { label: "حسابي", to: "/driver/profile", icon: UserRound }
      ]}
    />
  );
}
