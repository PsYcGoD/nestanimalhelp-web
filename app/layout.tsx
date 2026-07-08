import type { Metadata, Viewport } from "next";
import "./globals.css";
import MobileActionDock from "./_components/MobileActionDock";
import PublicFooter from "./_components/PublicFooter";
import PublicHeader from "./_components/PublicHeader";

export const metadata: Metadata = {
  title: "NEST Animal Help - Emergency Animal Rescue India",
  description: "Find verified emergency help for injured, sick, or distressed animals in seconds. 460+ organizations, 13 helplines, 10 guides across 9 cities.",
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/icon-192.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#00843d',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">
        <PublicHeader />
        {children}
        <PublicFooter />
        <MobileActionDock />
      </body>
    </html>
  );
}
