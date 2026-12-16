import React, { Suspense } from "react";
import Link from "next/link";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import {
  Google_Sans,
  IBM_Plex_Sans_Thai,
  Noto_Sans_Thai_Looped,
  Noto_Serif_Thai,
  Prompt,
  Sarabun,
  Thasadith,
} from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { MobileBottomNav, Navbar } from "@/components/Navbar";
import { SettingsModal } from "@/components/SettingsModal";
import { AchievementToast } from "@/components/AchievementToast";
import { WelcomeGate } from "@/components/WelcomeGate";

const thasadith = Thasadith({
  weight: ["700"],
  subsets: ["thai", "latin"],
  variable: "--font-thasadith",
});

const sarabun = Sarabun({
  weight: ["700"],
  subsets: ["thai", "latin"],
  preload: false,
  variable: "--font-sarabun",
});

const chulacharas = localFont({
  src: [
    { path: "../fonts/ChulaCharasNew-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ChulaCharasNew-Bold.woff2", weight: "700", style: "normal" },
  ],
  preload: false,
  variable: "--font-chulacharas",
});

const googleSansThai = Google_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  preload: false,
  adjustFontFallback: false,
  variable: "--font-google-sans-thai",
});

const notoSerifThai = Noto_Serif_Thai({
  weight: ["400", "600", "700"],
  subsets: ["thai", "latin"],
  preload: false,
  variable: "--font-noto-serif-thai",
});

const notoSansThaiLooped = Noto_Sans_Thai_Looped({
  weight: ["400", "600", "700"],
  subsets: ["thai", "latin"],
  preload: false,
  variable: "--font-noto-sans-thai-looped",
});

const ibmPlexThai = IBM_Plex_Sans_Thai({
  weight: ["400", "600", "700"],
  subsets: ["thai", "latin"],
  preload: false,
  variable: "--font-ibm-plex-thai",
});

const promptFont = Prompt({
  weight: ["400", "600", "700"],
  subsets: ["thai", "latin"],
  preload: false,
  variable: "--font-prompt",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9f6ef" },
    { media: "(prefers-color-scheme: dark)", color: "#141210" },
  ],
};

export const metadata: Metadata = {
  title: "MantraQuests (มนตราเควส) — ฝึกพิมพ์และท่องบทสวดทางพระพุทธศาสนา",
  description:
    "พื้นที่สงบสำหรับฝึกพิมพ์สัมผัสภาษาไทย–บาลี ท่องจำบทสวดมนต์ พระสูตร พิธีสงฆ์ คาถาสำคัญ และคำแปลทั้งบรรทัด",
  applicationName: "MantraQuests",
  appleWebApp: {
    capable: true,
    title: "MantraQuests",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/favicon-32.png?v=2.0.5", sizes: "32x32", type: "image/png" },
      { url: "/logo.png?v=2.0.5", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon-32.png?v=2.0.5",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      suppressHydrationWarning
      className={`${thasadith.variable} ${sarabun.variable} ${chulacharas.variable} ${googleSansThai.variable} ${notoSerifThai.variable} ${notoSansThaiLooped.variable} ${ibmPlexThai.variable} ${promptFont.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-bg-primary text-text-primary">
        <AppProvider>
          <Suspense
            fallback={
              <header className="h-16 border-b border-border-hairline bg-bg-primary" />
            }
          >
            <Navbar />
          </Suspense>
          <main className="animate-page-enter relative mx-auto w-full max-w-6xl flex-1 px-3.5 py-5 pb-24 sm:px-6 sm:py-9 md:pb-10">
            {children}
          </main>
          <footer className="mb-16 border-t border-border-hairline bg-bg-surface/80 py-5 text-center text-xs text-text-muted md:mb-0">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2 px-4 font-label text-balance-thai">
              <span>มนตราเควส (MantraQuests) • ฝึกสติผ่านปลายนิ้วและการภาวนา •</span>
              <Link
                href="/info"
                className="inline-flex items-center gap-1 rounded-full border border-gold-accent/40 bg-gold-soft/70 px-2.5 py-0.5 text-gold-accent transition-colors hover:border-gold-accent hover:bg-gold-soft"
              >
                รุ่น ๓.๒.๕ (ประวัติการอัปเดต)
              </Link>
            </div>
          </footer>
          <Suspense fallback={null}>
            <MobileBottomNav />
          </Suspense>
          <SettingsModal />
          <AchievementToast />
          <Suspense fallback={null}>
            <WelcomeGate />
          </Suspense>
        </AppProvider>
      </body>
    </html>
  );
}
