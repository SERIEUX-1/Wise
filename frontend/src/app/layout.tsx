import type { Metadata, Viewport } from "next";
import "./globals.css";
import { WiseProvider } from "@/components/WiseProvider";

export const metadata: Metadata = {
  title: "Wise",
  description: "Trilingual voice, language, public speaking, and mission tutor.",
  applicationName: "Wise",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/logo.svg", apple: "/logo.svg" },
  appleWebApp: { capable: true, title: "Wise", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0b1220",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="rw">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Outfit:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">
        <WiseProvider>{children}</WiseProvider>
      </body>
    </html>
  );
}
