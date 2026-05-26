import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin", "vietnamese"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NutriSnap — Ăn thông minh, sống khỏe hơn",
  description: "Theo dõi calo và dinh dưỡng thông minh bằng AI",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NutriSnap",
  },
};

export const viewport: Viewport = {
  themeColor: "#2ECC71",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={nunito.variable}>
      <body className="font-sans antialiased">
        <div className="app-shell">{children}</div>
      </body>
    </html>
  );
}
