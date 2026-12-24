import type { Metadata } from "next";
import { inter } from "@/ui/fonts";
import "@/ui/globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/ui/components/sonner";
import { TooltipProvider } from "@/ui/components/tooltip";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/react";

export const metadata: Metadata = {
  title: {
    template: "%s | Applimap AI",
    default: "Applimap AI",
  },
  description:
    "An AI-driven career assistant that tracks your job applications with smart JD analysis and automated reminders.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", "font-sans", inter.variable)}
    >
      <body>
        <TooltipProvider>
          <Toaster />
          {children}
        </TooltipProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
