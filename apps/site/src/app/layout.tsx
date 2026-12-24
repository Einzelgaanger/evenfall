import type { Metadata, Viewport } from "next";
import "@fontsource-variable/hanken-grotesk";
import "@fontsource-variable/literata";
import { APP } from "@app/core";
import "./globals.css";

export const metadata: Metadata = {
  title: APP.name,
  description: APP.line,
  applicationName: APP.name,
  appleWebApp: { capable: true, title: APP.name, statusBarStyle: "black-translucent" },
  icons: { icon: [{ url: "/icon-192.png", sizes: "192x192" }, { url: "/icon-512.png", sizes: "512x512" }], apple: "/icon-192.png" },
  openGraph: { title: APP.name, description: APP.line, type: "website" },
};
export const viewport: Viewport = { themeColor: "#0d3236", width: "device-width", initialScale: 1, viewportFit: "cover" };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
