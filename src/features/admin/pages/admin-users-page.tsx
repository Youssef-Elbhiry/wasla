import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search, UserPlus, UserRound, Ban, Check, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { AuthFormField } from "@/features/auth/components/auth-form-field";
import { registerSchema } from "@/features/auth/auth.schemas";
import { registerAccount } from "@/features/auth/api/auth.api";
import type { Role } from "@/features/auth/api/auth.types";
import type { AdminUser } from "@/features/admin/api/admin.types";
import { AdminErrorState } from "@/features/admin/components/admin-query-state";
import {
  useAdminUserActions,
  useAdminUsers,
  type AdminUserKind
} from "@/features/admin/hooks/use-admin-users";
import { getApiErrorMessage } from "@/lib/api-error-message";
import { cn } from "@/lib/utils";
import { z } from "zod";

interface AdminUsersPageProps {
  kind: AdminUserKind;
}

const adminRegisterSchema = registerSchema.and(z.object({
  role: z.enum(["Driver", "Admin", "Customer"])
}));

type AdminRegisterForm = z.infer<typeof adminRegisterSchema>;

const roleLabels: Record<Role, string> = {
  Driver: "سائق",
  Admin: "مدير",
  Customer: "عميل"
};

function AddUserDialog({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<AdminRegisterForm>({
    resolver: zodResolver(adminRegisterSchema),
    defaultValues: { role: "Driver" }
  });

  const submit = handleSubmit(async (values) => {
    setFormError("");
    try {
      await registerAccount(values);
      toast.success("تم إنشاء الحساب بنجاح.");
      reset({ role: "Driver" });
      setOpen(false);
      onCreated();
    } catch (error) {
      setFormError(getApiErrorMessage(error, "تعذر إنشاء الحساب."));
    }
  });

  return (
    <>
      <Button type="button" onClick={() => setOpen(true)}>
        <UserPlus className="size-4" aria-hidden="true" />
        إضافة سائق
      </Button>
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) {
            setFormError("");
            reset({ role: "Driver" });
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogTitle>إضافة حساب</DialogTitle>
          <form
            className="mt-5 space-y-4"
            onSubmit={(event) => void submit(event)}
          >
            <AuthFormField
              label="الاسم"
              autoComplete="name"
              placeholder="الاسم بالكامل"
              error={errors.name?.message}
              {...register("name")}
            />
            <AuthFormField
              label="رقم الهاتف"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="01012345678"
              error={errors.phoneNumber?.message}
              {...register("phoneNumber")}
            />
            <div className="space-y-2">
              <label htmlFor="admin-role" className="text-sm font-bold">
                الدور
              </label>
              <select
                id="admin-role"
                className="h-12 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register("role")}
              >
                {(["Driver", "Admin", "Customer"] as const).map((role) => (
                  <option key={role} value={role}>
                    {roleLabels[role]}
                  </option>
                ))}
              </select>
            </div>
            <AuthFormField
              label="كلمة المرور"
              type="password"
              autoComplete="new-password"
              error={errors.password?.message}
              {...register("password")}
            />
            <AuthFormField
              label="تأكيد كلمة المرور"
              type="password"
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />
            {formError && (
              <p role="alert" className="text-sm font-semibold text-destructive">
                {formError}
              </p>
            )}
            <div className="flex gap-3 pt-1">
              <Button type="submit" className="flex-1" disabled={isSubmitting}>
                {isSubmitting ? "جارٍ الإنشاء..." : "إنشاء الحساب"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                إلغاء
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function DeleteUserDialog({
  user,
  onClose,
  onConfirm,
  busy
}: {
  user: AdminUser | null;
  onClose: () => void;
  onConfirm: () => void;
  busy: boolean;
}) {
  return (
    <Dialog open={Boolean(user)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogTitle>تأكيد حذف الحساب</DialogTitle>
        <DialogDescription>
          هل تريد حذف حساب {user?.name}؟ لا يمكن التراجع عن هذا الإجراء.
        </DialogDescription>
        <div className="mt-6 flex gap-3">
          <Button
            type="button"
            variant="destructive"
            className="flex-1"
            disabled={busy}
            onClick={onConfirm}
          >
            {busy ? "جارٍ الحذف..." : "حذف الحساب"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            إلغاء
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function UserRow({
  user,
  kind,
  busy,
  onBlock,
  onUnblock,
  onDelete
}: {
  user: AdminUser;
  kind: AdminUserKind;
  busy: boolean;
  onBlock: () => void;
  onUnblock: () => void;
  onDelete: () => void;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary">
          <UserRound className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate font-bold">{user.name}</h3>
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-bold",
                user.isBlocked
                  ? "bg-destructive/10 text-destructive"
                  : "bg-emerald-100 text-emerald-800"
              )}
            >
              {user.isBlocked ? "محظور" : "نشط"}
            </span>
          </div>
          <p dir="ltr" className="mt-1 text-end text-sm text-muted-foreground">
            {user.phoneNumber}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {"totalBookings" in user && user.totalBookings !== undefined && (
              <span>الحجوزات: {user.totalBookings.toLocaleString("ar-EG")}</span>
            )}
            {user.completedBookings !== undefined && (
              <span>
                المكتملة: {user.completedBookings.toLocaleString("ar-EG")}
              </span>
            )}
            {kind === "customers" && user.cancelledBookings !== undefined && (
              <span>
                الملغاة: {user.cancelledBookings.toLocaleString("ar-EG")}
              </span>
            )}
            {user.ratingAverage !== undefined && (
              <span>التقييم: {user.ratingAverage.toLocaleString("ar-EG")}</span>
            )}
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
        <Button
          type="button"
          size="sm"
          variant={user.isBlocked ? "secondary" : "outline"}
          disabled={busy}
          onClick={user.isBlocked ? onUnblock : onBlock}
        >
          {user.isBlocked ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <Ban className="size-4" aria-hidden="true" />
          )}
          {user.isBlocked ? "إلغاء الحظر" : "حظر"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          disabled={busy}
          onClick={onDelete}
        >
          <Trash2 className="size-4" aria-hidden="true" />
          حذف
        </Button>
      </div>
    </Card>
  );
}

export function AdminUsersPage({ kind }: AdminUsersPageProps) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const { data, isLoading, isError, refetch } = useAdminUsers(kind, page, search.trim());
  const { block, unblock, remove } = useAdminUserActions();
  const title = kind === "drivers" ? "السائقون" : "العملاء";
  const actionBusy =
    block.isPending || unblock.isPending || remove.isPending;

  useEffect(() => {
    setPage(1);
  }, [search]);

  const showActionError = (error: unknown) =>
    toast.error(getApiErrorMessage(error, "تعذر تنفيذ الإجراء."));

  return (
    <section className="space-y-5 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold">{title}</h2>
        </div>
        {kind === "drivers" && (
          <AddUserDialog
            onCreated={() => {
              void queryClient.invalidateQueries({ queryKey: ["admin", "drivers"] });
              void queryClient.invalidateQueries({ queryKey: ["admin", "customers"] });
              void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
            }}
          />
        )}
      </div>

      <label className="relative block">
        <Search className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={`ابحث في ${title} بالاسم أو رقم الهاتف`}
          aria-label={`ابحث في ${title}`}
          className="ps-11"
        />
      </label>

      {isLoading ? (
        <div className="grid gap-3">
          {Array.from({ length: 4 }, (_, index) => (
            <Card key={index} className="space-y-3 p-4">
              <LoadingSkeleton className="h-5 w-36" />
              <LoadingSkeleton className="h-4 w-28" />
              <LoadingSkeleton className="h-9 w-full" />
            </Card>
          ))}
        </div>
      ) : isError || !data ? (
        <AdminErrorState onRetry={() => void refetch()} />
      ) : data.items.length === 0 ? (
        <EmptyState
          title="لا توجد نتائج"
          description="لم نعثر على حسابات تطابق البحث."
          icon={<Search className="size-6" />}
        />
      ) : (
        <>
          <div className="grid gap-3">
            {data.items.map((user) => (
              <UserRow
                key={user.id}
                user={user}
                kind={kind}
                busy={actionBusy}
                onBlock={() =>
                  block.mutate(user.id, {
                    onSuccess: () => toast.success("تم حظر المستخدم بنجاح."),
                    onError: showActionError
                  })
                }
                onUnblock={() =>
                  unblock.mutate(user.id, {
                    onSuccess: () => toast.success("تم إلغاء حظر المستخدم بنجاح."),
                    onError: showActionError
                  })
                }
                onDelete={() => setDeleteTarget(user)}
              />
            ))}
          </div>
          <div className="flex w-full items-center justify-end gap-3 pt-2">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={page <= 1 || isLoading}
                onClick={() => setPage((current) => current - 1)}
              >
                السابق
              </Button>
              <span className="min-w-16 text-center text-xs text-muted-foreground">
                {page.toLocaleString("ar-EG")} /{" "}
                {Math.max(1, Math.ceil(data.totalCount / data.pageSize)).toLocaleString("ar-EG")}
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={
                  page >= Math.ceil(data.totalCount / data.pageSize) ||
                  isLoading
                }
                onClick={() => setPage((current) => current + 1)}
              >
                التالي
              </Button>
            </div>
          </div>
        </>
      )}

      <DeleteUserDialog
        user={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        busy={remove.isPending}
        onConfirm={() => {
          if (!deleteTarget) return;
          remove.mutate(deleteTarget.id, {
            onSuccess: () => {
              toast.success("تم حذف المستخدم بنجاح.");
              setDeleteTarget(null);
            },
            onError: showActionError
          });
        }}
      />
    </section>
  );
}
