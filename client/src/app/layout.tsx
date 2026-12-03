import "../styles/common.css";
import "../styles/globals.css";
import "../styles/variables.css";

import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import localFont from "next/font/local";

import Footer from "@/components/layout/footer/Footer";
import MobileBrand from "@/components/layout/navbar/MobileBrand";
import Navbar from "@/components/layout/navbar/Navbar";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const paperMono = localFont({
  src: "../fonts/paper-mono/webfonts/PaperMono[wght].woff2",
  variable: "--font-paper-mono",
  weight: "100 800",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Tärpit - Betting tracker",
  description: "Track your bets without annoying Excel sheets",
  icons: {
    icon: "/logo.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable}  ${paperMono.variable}`}>
      <body>
        <MobileBrand />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
