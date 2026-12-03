import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Google_Sans, Sarabun, Thasadith } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Navbar } from "@/components/Navbar";
import { SettingsModal } from "@/components/SettingsModal";

const googleSans = Google_Sans({
  weight: ["500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--font-google-sans",
});

const thasadith = Thasadith({
  weight: ["700"],
  subsets: ["thai", "latin"],
  variable: "--font-thasadith",
});

const sarabun = Sarabun({
  weight: ["500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--font-sarabun",
});

export const metadata: Metadata = {
  title: "MantraQuests (มนตราเควส) — ฝึกพิมพ์และท่องบทสวดทางพระพุทธศาสนา",
  description:
    "พื้นที่สงบสำหรับฝึกพิมพ์สัมผัสภาษาไทย–บาลี ท่องจำบทสวดมนต์ พิธีสงฆ์ คาถาสำคัญ และคำแปลศัพท์ทีละคำ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      suppressHydrationWarning
      className={`${googleSans.variable} ${thasadith.variable} ${sarabun.variable} h-full antialiased`}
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
          <main className="relative mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            {children}
          </main>
          <footer className="border-t border-border-hairline bg-bg-surface/60 py-6 text-center text-xs text-text-muted">
            <div className="mx-auto max-w-5xl px-4 font-label">
              MantraQuests (มนตราเควส) • ฝึกสติผ่านปลายนิ้วและการภาวนา • Patch 1.2
            </div>
          </footer>
          <SettingsModal />
        </AppProvider>
      </body>
    </html>
  );
}
