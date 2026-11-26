import type { Metadata } from "next";
import { Nunito_Sans, Cairo } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { ToastProvider } from "@/context/ToastContext";
import SessionWrapper from "@/components/SessionWrapper";

const nunito = Nunito_Sans({
  variable: "--font-latin",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
  display: "swap",
});

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Zesto — Coffee Menu",
  description: "Zesto digital menu — hot drinks, espresso, iced coffee and desserts.",
  keywords: ["Zesto", "coffee", "menu", "digital menu"],
  openGraph: {
    title: "Zesto Menu",
    description: "Fresh coffee, full of zest",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`${nunito.variable} ${cairo.variable} antialiased bg-bg text-ink min-h-screen`}>
        <SessionWrapper>
          <ThemeProvider>
            <LanguageProvider>
              <ToastProvider>{children}</ToastProvider>
            </LanguageProvider>
          </ThemeProvider>
        </SessionWrapper>
      </body>
    </html>
  );
}
