import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { MessageSquareText } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle
} from "@/components/ui/dialog";
import { useSendCustomerFeedback } from "@/features/customer/hooks/use-customer-bookings";
import { getApiErrorMessage } from "@/lib/api-error-message";

const feedbackSchema = z.object({
  message: z.string().trim().min(1, "اكتب ملاحظتك أولًا").max(2000, "الحد الأقصى 2000 حرف")
});

type FeedbackValues = z.infer<typeof feedbackSchema>;

export function CustomerFeedbackCard() {
  const [open, setOpen] = useState(false);
  const sendFeedback = useSendCustomerFeedback();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<FeedbackValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { message: "" }
  });

  const submit = handleSubmit(async ({ message }) => {
    try {
      await sendFeedback.mutateAsync(message.trim());
      reset();
      setOpen(false);
      toast.success("شكرًا لك، وصلت ملاحظاتك.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "تعذر إرسال الملاحظة."));
    }
  });

  return (
    <>
      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-start gap-4">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
            <MessageSquareText className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-extrabold">أخبرنا برأيك لتحسين النظام</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              ملاحظاتك تساعدنا على تحسين وصلة.
            </p>
          </div>
        </div>
        <Button type="button" variant="outline" onClick={() => setOpen(true)}>
          شاركنا رأيك
        </Button>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent dir="rtl">
          <DialogTitle>ملاحظاتك تهمنا</DialogTitle>
          <DialogDescription>
            أخبرنا برأيك لتحسين النظام.
          </DialogDescription>
          <form
            className="mt-5 space-y-4"
            onSubmit={(event) => void submit(event)}
            noValidate
          >
            <label htmlFor="feedback-message" className="block text-sm font-bold">
              الملاحظة
            </label>
            <textarea
              id="feedback-message"
              rows={5}
              maxLength={2000}
              className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...register("message")}
            />
            {errors.message && (
              <p role="alert" className="text-xs font-semibold text-destructive">
                {errors.message.message}
              </p>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={sendFeedback.isPending}
            >
              {sendFeedback.isPending ? "جارٍ الإرسال..." : "إرسال الملاحظة"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
