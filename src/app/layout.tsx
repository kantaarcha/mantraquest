import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Sarabun, Thasadith } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Navbar } from "@/components/Navbar";
import { SettingsModal } from "@/components/SettingsModal";

const thasadith = Thasadith({
  weight: ["400", "700"],
  subsets: ["thai", "latin"],
  variable: "--font-thasadith",
});

const plusJakarta = Plus_Jakarta_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-jakarta",
});

const sarabun = Sarabun({
  weight: ["400", "500", "600"],
  subsets: ["thai", "latin"],
  variable: "--font-sarabun",
});

export const metadata: Metadata = {
  title: "MantraQuest — ฝึกพิมพ์และท่องบทสวดทางพระพุทธศาสนา",
  description:
    "พื้นที่สงบสำหรับฝึกพิมพ์สัมผัสภาษาไทย-บาลี และท่องจำบทสวดมนต์ พร้อมคำแปลและเกร็ดธรรมะ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      suppressHydrationWarning
      className={`${thasadith.variable} ${plusJakarta.variable} ${sarabun.variable} h-full antialiased`}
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
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            {children}
          </main>
          <footer className="border-t border-border-hairline py-6 text-center text-xs text-text-muted">
            <div className="mx-auto max-w-5xl px-4">
              MantraQuest • ฝึกสติผ่านปลายนิ้วและการภาวนา • Patch 1.0
            </div>
          </footer>
          <SettingsModal />
        </AppProvider>
      </body>
    </html>
  );
}
