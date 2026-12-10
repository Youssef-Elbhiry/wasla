export interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

let deferredPrompt: InstallPromptEvent | null = null;

export function setDeferredPwaInstall(event: InstallPromptEvent | null) {
  deferredPrompt = event;
}

export function isPwaInstalled() {
  return (
    (typeof window.matchMedia === "function" &&
      window.matchMedia("(display-mode: standalone)").matches) ||
    ("standalone" in navigator && navigator.standalone === true)
  );
}

export async function requestPwaInstall() {
  if (!deferredPrompt) return "unavailable" as const;
  const promptEvent = deferredPrompt;
  deferredPrompt = null;
  window.dispatchEvent(new Event("wasla:pwa-install-requested"));
  await promptEvent.prompt();
  const choice = await promptEvent.userChoice;
  return choice.outcome;
}
