import type { Metadata, Viewport } from "next";
import { Hind_Vadodara, Mogra } from "next/font/google";
import "./globals.css";

// Both are drawn for Gujarati and English together. Mogra looks like a painted shop sign.
const sign = Mogra({ weight: "400", subsets: ["latin", "gujarati"], variable: "--font-mogra" });
const text = Hind_Vadodara({ weight: ["500", "600"], subsets: ["latin", "gujarati"], variable: "--font-hind" });

// On Vercel this is the address of the live site; share pictures need the full address.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

const title = "Dokelav street in 3D";
const description =
  "Walk through a real village in Gujarat in your browser. Ride the horse, ask a buffalo for milk and play cricket in the street. Free, on phone and computer.";

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title,
  description,
  applicationName: title,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: title, title, description, locale: "en_IN" },
  twitter: { card: "summary_large_image", title, description },
  appleWebApp: { capable: true, title: "Dokelav", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#1d130e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sign.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
