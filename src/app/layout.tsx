import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Resolute — build the system that keeps them",
  description:
    "Turn a big New Year's resolution into a tiny daily action, and watch your constellation grow.",
};

export const viewport: Viewport = {
  themeColor: "#0a0f24",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="night">
      <body>{children}</body>
    </html>
  );
}
