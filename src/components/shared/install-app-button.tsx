import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { isPwaInstalled, requestPwaInstall } from "@/lib/pwa-install";
import { cn } from "@/lib/utils";
import type { ButtonProps } from "@/components/ui/button";

interface InstallAppButtonProps {
  variant?: ButtonProps["variant"];
  label?: string;
  className?: string;
}

export function InstallAppButton({
  variant = "default",
  label = "تثبيت التطبيق",
  className
}: InstallAppButtonProps) {
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpInstructions, setHelpInstructions] = useState("");

  const install = async () => {
    if (isPwaInstalled()) {
      toast.success("وصلة مثبتة بالفعل على جهازك.");
      return;
    }

    try {
      const result = await requestPwaInstall();
      if (result === "unavailable") {
        const userAgent = navigator.userAgent;
        const isAppleMobile =
          /iPhone|iPad|iPod/.test(userAgent) ||
          (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

        if (isAppleMobile) {
          setHelpInstructions(
            "افتح وصلة في Safari، واضغط «مشاركة» ثم اختر «إضافة إلى الشاشة الرئيسية»."
          );
        } else if (/Android/i.test(userAgent)) {
          setHelpInstructions(
            "افتح قائمة Chrome (⋮)، ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»."
          );
        } else {
          setHelpInstructions(
            "افتح قائمة المتصفح أو رمز التثبيت في شريط العنوان، ثم اختر «تثبيت وصلة»."
          );
        }

        setHelpOpen(true);
      }
      if (result === "accepted") toast.success("تم تثبيت وصلة.");
    } catch {
      toast.error("تعذر بدء تثبيت التطبيق. حاول مرة أخرى من قائمة المتصفح.");
    }
  };

  return (
    <>
      <Button
        type="button"
        variant={variant}
        className={cn("w-full sm:w-auto", className)}
        onClick={() => void install()}
      >
        <Download className="size-4" aria-hidden="true" />
        {label}
      </Button>
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent dir="rtl">
          <DialogTitle>إضافة وصلة إلى الشاشة الرئيسية</DialogTitle>
          <DialogDescription>{helpInstructions}</DialogDescription>
        </DialogContent>
      </Dialog>
    </>
  );
}
