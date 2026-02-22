import type { Metadata, Viewport } from "next";
import { Noto_Sans_Bengali } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-bengali",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#312e81",
};

export const metadata: Metadata = {
  title: "ইফতার ফাইন্ডার ময়মনসিংহ | আজ কোথায় ইফতার দেওয়া হচ্ছে",
  description:
    "রমজান মাসে ময়মনসিংহ শহরের মসজিদগুলোতে কোথায় ইফতার দেওয়া হচ্ছে তা সহজেই খুঁজে বের করুন। কমিউনিটি ভিত্তিক তথ্য সংগ্রহ।",
  keywords: [
    "ইফতার",
    "ময়মনসিংহ",
    "রমজান",
    "মসজিদ",
    "iftar",
    "mymensingh",
    "ramadan",
    "mosque",
    "ইফতার ফাইন্ডার",
    "iftar finder",
  ],
  authors: [{ name: "Iftar Finder Mymensingh" }],
  openGraph: {
    title: "ইফতার ফাইন্ডার ময়মনসিংহ",
    description:
      "আজ কোথায় ইফতার দেওয়া হচ্ছে দেখুন - ময়মনসিংহের মসজিদগুলোতে ইফতারের তথ্য",
    type: "website",
    locale: "bn_BD",
    siteName: "ইফতার ফাইন্ডার ময়মনসিংহ",
  },
  twitter: {
    card: "summary_large_image",
    title: "ইফতার ফাইন্ডার ময়মনসিংহ",
    description:
      "আজ কোথায় ইফতার দেওয়া হচ্ছে দেখুন - ময়মনসিংহের মসজিদগুলোতে ইফতারের তথ্য",
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" dir="ltr">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {/* Pre-connect to tile CDN so map tiles load instantly */}
        <link rel="preconnect" href="https://a.basemaps.cartocdn.com" />
        <link rel="preconnect" href="https://b.basemaps.cartocdn.com" />
        <link rel="preconnect" href="https://c.basemaps.cartocdn.com" />
        <link rel="preconnect" href="https://d.basemaps.cartocdn.com" />
        <link rel="dns-prefetch" href="https://a.basemaps.cartocdn.com" />
        <link rel="dns-prefetch" href="https://b.basemaps.cartocdn.com" />
        <link rel="dns-prefetch" href="https://c.basemaps.cartocdn.com" />
        <link rel="dns-prefetch" href="https://d.basemaps.cartocdn.com" />
      </head>
      <body className={`${notoSansBengali.variable} font-sans`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
