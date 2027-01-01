import type { Metadata, Viewport } from "next";
import { Hind_Vadodara, Mogra } from "next/font/google";
import "./globals.css";

// Both are drawn for Gujarati and English together. Mogra looks like a painted shop sign.
const sign = Mogra({ weight: "400", subsets: ["latin", "gujarati"], variable: "--font-mogra" });
const text = Hind_Vadodara({ weight: ["500", "600"], subsets: ["latin", "gujarati"], variable: "--font-hind" });

export const metadata: Metadata = {
  title: "Dokelav street in 3D",
  description: "Walk through a village street in Dokelav, Gujarat.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#4d1713",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sign.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
