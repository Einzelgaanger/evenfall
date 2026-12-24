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
  icons: { apple: "/icon-192.png" },
};
export const viewport: Viewport = { themeColor: "#0d3236", width: "device-width", initialScale: 1, viewportFit: "cover" };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
