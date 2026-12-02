import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import Script from "next/script";
import "./globals.css";
import "./polish.css";
import ChatWidget from "@/components/site/ChatWidget";
import ThemeSync from "@/components/site/ThemeSync";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const siteTitle = "P. Mohana Priya | AI & Full Stack Developer";
const siteDescription =
  "Portfolio of P. Mohana Priya, AI & Full Stack Developer and aspiring AI Engineer: skills, projects, experience and certificates.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteTitle, template: "%s | P. Mohana Priya" },
  description: siteDescription,
  openGraph: {
    type: "website",
    siteName: "P. Mohana Priya | Portfolio",
    title: siteTitle,
    description: siteDescription,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#070d20",
};

const themeScript = `try{if(localStorage.getItem("theme")==="light"&&!location.pathname.startsWith("/admin"))document.documentElement.dataset.theme="light"}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
        <Suspense fallback={null}>
          <ThemeSync />
          <ChatWidget />
        </Suspense>
      </body>
    </html>
  );
}
