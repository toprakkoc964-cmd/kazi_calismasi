import type { Metadata, Viewport } from "next";
import { Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin", "latin-ext"],
  variable: "--font-serif",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Arkeoloji & Kazı Çalışma Rehberi",
  description:
    "Arkeoloji, kazı teknikleri, eser inceleme, test soruları ve sözlü mülakat hazırlık uygulaması.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#F7F3EB",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${newsreader.variable} ${plusJakarta.variable}`}>
      <body className="min-h-dvh bg-parchment font-sans text-ink antialiased selection:bg-clay/20 selection:text-ink">
        {children}
      </body>
    </html>
  );
}
