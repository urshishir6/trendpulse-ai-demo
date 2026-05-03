import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { MeshGradientBackground } from "@/components/ui/MeshGradientBackground";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Trendpulse AI",
  description: "Trend intelligence, AI copy, and scheduling in one fluid workspace.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fafafa",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-dvh antialiased text-slate-900">
        <MeshGradientBackground />
        {children}
      </body>
    </html>
  );
}
