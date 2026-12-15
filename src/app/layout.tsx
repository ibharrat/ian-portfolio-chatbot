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
  title: "Ian Bharrat | Portfolio AI Assistant",
  description:
    "Ask questions about Ian Bharrat's background, cloud experience, data analytics projects, and career aspirations.",
  keywords: [
    "Ian Bharrat",
    "Cloud Engineer",
    "DevOps",
    "Terraform",
    "Data Analytics",
    "Software Engineer",
  ],
  authors: [{ name: "Ian Bharrat" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark bg-[#160a0f]">
      <body
        className={`${playfairDisplay.variable} ${geistMono.variable} font-sans antialiased bg-[#160a0f] text-[#dfd2d6] min-h-screen selection:bg-[#451e31] selection:text-[#f0e6e9]`}
      >
        {children}
      </body>
    </html>
  );
}
