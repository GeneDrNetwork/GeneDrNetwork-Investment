import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "GeneDrNetwork – Investment Intelligence",
  description: "Institutional-grade research dashboard for AI, biotechnology, healthcare, genomics and future technology.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-theme="light"><body className={`${geist.variable} ${mono.variable}`}>{children}</body></html>;
}
