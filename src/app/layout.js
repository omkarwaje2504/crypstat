import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import ProjectRibbon from "@/components/ProjectRibbon";

const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body" });
const heading = Space_Grotesk({ subsets: ["latin"], variable: "--font-heading" });

export const metadata = {
  title: { default: "Crypstat - Crypto analytics and trading", template: "%s | Crypstat" },
  description:
    "Live crypto prices, market caps and charts in one place. Analyse the market and trade from your INR wallet with Crypstat.",
  robots: { index: true, follow: true },
};

export const viewport = { themeColor: "#05080f" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${body.variable} ${heading.variable}`}>
      <body className="min-h-screen font-sans">
        <ProjectRibbon />
        {children}
      </body>
    </html>
  );
}
