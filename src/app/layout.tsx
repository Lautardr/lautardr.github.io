import type { Metadata, Viewport } from "next";
import { Anybody, Atkinson_Hyperlegible_Next } from "next/font/google";
import { site } from "@/config/site";
import { locale, t } from "@/content";
import "./globals.css";

const anybody = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anybody" });
const atkinson = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-atkinson", adjustFontFallback: false });

export const metadata: Metadata = {
  ...(site.url && { metadataBase: new URL(site.url), alternates: { canonical: "/" } }),
  title: t.meta.title,
  description: t.meta.description,
  authors: [{ name: site.name }],
  openGraph: { type: "website", title: t.meta.title, description: t.meta.description },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

/** Runs before first paint so the saved theme never flashes. */
const themeScript = `(function(){var s;try{s=localStorage.getItem("theme")}catch(e){}
document.documentElement.dataset.theme=s==="day"||s==="night"?s:matchMedia("(prefers-color-scheme: dark)").matches?"night":"day"})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang={locale}
      className={`${anybody.variable} ${atkinson.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
