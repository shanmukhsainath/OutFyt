import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { Footer } from "@/components/layout/Footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "OutFyt — AI Fashion Commerce",
  description: "Try on outfits with AI, shop from nearby stores, get delivery in 60–90 minutes. The next-generation fashion commerce platform.",
  keywords: ["fashion", "AI try-on", "ecommerce", "outfit", "style"],
  openGraph: {
    title: "OutFyt — AI Fashion Commerce",
    description: "Try on outfits with AI, get them delivered in 60 minutes.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Navbar />
        <CartDrawer />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
