import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import { Snowfall } from "@/components/festive/snowfall";
import "./globals.css";

// Self-hosted from npm (@fontsource-variable) so builds never depend on fonts.googleapis.com.
const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});
const fraunces = localFont({
  src: "../../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2",
  weight: "100 900",
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Gift Exchange", template: "%s · Gift Exchange" },
  description: "Draw names for your Secret Santa gift exchange.",
  applicationName: "Gift Exchange",
  // Lets people "Add to Home Screen" and open it like an app.
  appleWebApp: { capable: true, title: "Gift Exchange", statusBarStyle: "black" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0E2419",
  colorScheme: "dark",
  // Lets the phone action bar sit above the iPhone home indicator.
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body>
        <Snowfall />
        {children}
        <Toaster
          position="top-center"
          offset={{ top: "calc(env(safe-area-inset-top) + 16px)" }}
          mobileOffset={{ top: "calc(env(safe-area-inset-top) + 12px)" }}
          toastOptions={{ style: { background: "#163628", color: "#FBF6EC", border: "1px solid #24503F" } }}
        />
      </body>
    </html>
  );
}
