import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      dir="rtl"
      position="top-center"
      closeButton
      richColors
      toastOptions={{
        classNames: {
          toast: "font-sans"
        }
      }}
    />
  );
}
