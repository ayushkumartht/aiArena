import type { Metadata } from "next";
import { Playfair_Display, DM_Sans, DM_Mono } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({ 
  subsets: ["latin"],
  variable: "--font-playfair",
});

const dmSans = DM_Sans({ 
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

const dmMono = DM_Mono({ 
  weight: "400",
  subsets: ["latin"],
  variable: "--font-dm-mono",
});

export const metadata: Metadata = {
  title: "Visionnaire AI | Premium Interior Design",
  description: "AI-powered architectural visualization and space optimization.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable} ${dmMono.variable} h-full`} suppressHydrationWarning>
      <body className="h-full bg-[#f5f5f0] text-[#0a0a0a] overflow-hidden antialiased">
        {children}
      </body>
    </html>
  );
}
