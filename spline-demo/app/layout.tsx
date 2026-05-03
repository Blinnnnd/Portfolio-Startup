import type { Metadata } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});


const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  title: "Luna, Castillo & Rojas — Studio",
  description: "Startup portfolio — building the future of digital experiences",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#030712] text-white overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
