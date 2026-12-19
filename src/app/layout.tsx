import type { Metadata } from "next";
import { AppProviders } from "@/components/providers/app-providers";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "shopify | Curated Modern Commerce in Nepal",
    template: "%s | shopify Nepal",
  },
  description:
    "Your one-stop online store for electronics, fashion, accessories, and home essentials in Nepal. Shop in NPR with eSewa, Khalti, Fonepay & Cash on Delivery.",
  openGraph: {
    title: "shopify | Curated Modern Commerce in Nepal",
    description:
      "Shop Himalayan cashmere, full-grain leather, artisanal ceramics, and everyday tech across Nepal.",
    type: "website",
    locale: "en_NP",
    siteName: "shopify",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant:wght@500;600;700&family=Montserrat:wght@300;400;500;600;700&display=swap"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-background text-foreground antialiased"
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
