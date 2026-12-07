import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import "./globals.css";

// Self-hosted from npm (@fontsource-variable) so builds never depend on fonts.googleapis.com.
const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});
const bricolage = localFont({
  src: "../../node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-bricolage",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Gift Exchange", template: "%s · Gift Exchange" },
  description: "Draw names for your Secret Santa gift exchange.",
};

export const viewport: Viewport = { themeColor: "#10291F" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${bricolage.variable}`}>
      <body>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{ style: { background: "#183A2D", color: "#F4F1EA", border: "1px solid #24503F" } }}
        />
      </body>
    </html>
  );
}
