import type { PropsWithChildren } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface AuthFrameProps extends PropsWithChildren {
  title: string;
  description: string;
  footer: ReactNode;
}

export function AuthFrame({
  title,
  description,
  footer,
  children
}: AuthFrameProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div aria-hidden="true" className="pointer-events-none absolute -start-24 -top-28 size-72 rounded-full bg-primary/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -end-24 size-80 rounded-full bg-accent/20 blur-3xl" />
      <div className="relative w-full max-w-md">
        <Link
          to="/"
          className="mb-6 flex items-center justify-center gap-2 text-primary"
        >
          <span className="grid size-11 place-items-center rounded-2xl bg-primary text-lg font-extrabold text-primary-foreground">
            و
          </span>
          <span className="text-2xl font-extrabold">وصلة</span>
        </Link>
        <Card>
          <CardHeader className="text-center">
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>
            {children}
            <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
              {footer}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
