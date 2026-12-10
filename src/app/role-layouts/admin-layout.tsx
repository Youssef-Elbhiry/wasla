import { LayoutDashboard, MessageSquareText, Users, UserRound } from "lucide-react";
import { RoleLayout } from "@/app/role-layouts/role-layout";

export function AdminLayout() {
  return (
    <RoleLayout
      title="الإدارة"
      navigation={[
        { label: "لوحة التحكم", to: "/admin/dashboard", icon: LayoutDashboard },
        { label: "السائقون", to: "/admin/drivers", icon: UserRound },
        { label: "العملاء", to: "/admin/customers", icon: Users },
        { label: "الملاحظات", to: "/admin/feedback", icon: MessageSquareText }
      ]}
    />
  );
}
