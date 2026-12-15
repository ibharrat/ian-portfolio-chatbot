import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Ian Bharrat's Portfolio AI Agent",
  description:
    "Ask questions about Ian Bharrat's background, cloud experience, data analytics projects, and career aspirations.",
  keywords: [
    "Ian Bharrat",
    "Portfolio AI Agent",
    "Software Engineer",
    "Cloud Engineer",
    "DevOps",
    "Terraform",
    "Data Analytics",
  ],
  authors: [{ name: "Ian Bharrat" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark bg-[#1f0e15]">
      <body
        className={`${playfairDisplay.variable} ${geistMono.variable} font-sans antialiased bg-[#1f0e15] text-[#eadde1] min-h-screen selection:bg-[#59243c] selection:text-[#f6edf0]`}
      >
        {children}
      </body>
    </html>
  );
}
