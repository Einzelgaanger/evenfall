import type { Metadata } from "next";
import "@fontsource-variable/hanken-grotesk";
import "@fontsource-variable/literata";
import { APP } from "@app/core";
import "./globals.css";

export const metadata: Metadata = { title: APP.name, description: APP.line };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
