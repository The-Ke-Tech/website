import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Benson Okoth | Software Developer",
  description: "Personal website and portfolio of Benson Okoth, software developer based in Nairobi.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${mono.variable} font-sans antialiased`} style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}>
        <div className="blob bg-sky-500 w-96 h-96 -top-24 -left-24" />
        <div className="blob bg-purple-600 w-[28rem] h-[28rem] top-1/3 -right-32" style={{ animationDelay: "3s" }} />
        <div className="blob bg-indigo-500 w-80 h-80 bottom-0 left-1/4" style={{ animationDelay: "6s" }} />
        {children}
      </body>
    </html>
  );
}