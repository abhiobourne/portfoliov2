import type { Metadata } from "next";
import { Geist, Geist_Mono, Courier_Prime, Caveat, Playfair_Display } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const courierPrime = Courier_Prime({
  weight: ["400", "700"],
  variable: "--font-courier",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-handwriting",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://portfolio-jatin-two.vercel.app"),
  title: "Jatin Jadon | Resume",
  description: "Interactive Newspaper Resume of Jatin Jadon.",
  openGraph: {
    title: "Jatin Jadon | Resume",
    description: "Interactive detective-themed resume of Jatin Jadon, a full-stack software engineer.",
    type: "website",
    images: ["/pp.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jatin Jadon | Resume",
    description: "Interactive detective-themed resume of Jatin Jadon, a full-stack software engineer.",
    images: ["/pp.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${courierPrime.variable} ${caveat.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-serif">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
