import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  requestPwaInstall,
  setDeferredPwaInstall,
  type InstallPromptEvent
} from "@/lib/pwa-install";

export function InstallPrompt() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      const installEvent = event as InstallPromptEvent;
      setDeferredPwaInstall(installEvent);
      setPromptEvent(installEvent);
    };
    const onInstalled = () => {
      setDeferredPwaInstall(null);
      setPromptEvent(null);
    };
    const onRequested = () => setPromptEvent(null);

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("wasla:pwa-install-requested", onRequested);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("wasla:pwa-install-requested", onRequested);
      setDeferredPwaInstall(null);
    };
  }, []);

  if (!promptEvent) return null;

  const install = async () => {
    try {
      await requestPwaInstall();
      setPromptEvent(null);
    } catch {
      toast.error("تعذر بدء تثبيت التطبيق. حاول مرة أخرى من قائمة المتصفح.");
    }
  };

  return (
    <aside className="fixed inset-x-4 bottom-24 z-30 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-xl">
      <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
        <Download className="size-5" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">ثبّت تطبيق وصلة</p>
        <p className="text-xs text-muted-foreground">للوصول إليه بسهولة من جهازك</p>
      </div>
      <Button size="sm" onClick={() => void install()}>
        تثبيت
      </Button>
      <button
        type="button"
        aria-label="إخفاء"
        className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
        onClick={() => setPromptEvent(null)}
      >
        <X className="size-4" />
      </button>
    </aside>
  );
}
