import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://spendaudit.ai";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "SpendAudit — Find out where you're overpaying for AI tools",
    template: "%s | SpendAudit",
  },
  description:
    "Free AI spend audit for startups and engineering teams. Analyze your ChatGPT, Claude, Cursor, and GitHub Copilot subscriptions and find savings in under 2 minutes.",
  keywords: [
    "AI spend audit",
    "AI tool costs",
    "ChatGPT pricing",
    "Claude pricing",
    "Cursor pricing",
    "GitHub Copilot pricing",
    "AI subscription optimization",
    "startup AI costs",
    "reduce AI spend",
    "Credex",
  ],
  authors: [{ name: "Credex", url: "https://credex.ai" }],
  creator: "Credex",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: APP_URL,
    siteName: "SpendAudit",
    title: "SpendAudit — Find out where you're overpaying for AI tools",
    description:
      "Free AI spend audit for startups and engineering teams. Find savings in under 2 minutes.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "SpendAudit — AI Spend Audit Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SpendAudit — Find out where you're overpaying for AI tools",
    description:
      "Free AI spend audit for startups and engineering teams. Find savings in under 2 minutes.",
    images: ["/og-image.png"],
    creator: "@credexai",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f23" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-background text-foreground`}
      >
        {/* Skip to main content for keyboard/screen reader users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-lg focus:text-sm focus:font-medium"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
