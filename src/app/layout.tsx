import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "Retela Moda Circular | Ropa americana lista para usar",
    template: "%s | Retela Moda Circular",
  },
  description:
    "Tienda de ropa americana de segunda mano: prendas seleccionadas, lavadas, secadas y planchadas. Compra por Instagram y recibe en tu ciudad.",
  keywords: [
    "retela",
    "moda circular",
    "ropa americana",
    "ropa de segunda mano",
    "vintage",
    "thrift",
    "Chile",
  ],
  applicationName: "Retela Moda Circular",
  authors: [{ name: "Retela Moda Circular" }],
  creator: "Retela Moda Circular",
  publisher: "Retela Moda Circular",
  category: "fashion",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/logo.png", type: "image/png", sizes: "32x32" },
      { url: "/logo.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: "/logo.png",
    apple: [{ url: "/logo.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "es_CL",
    url: "/",
    siteName: "Retela Moda Circular",
    title: "Retela Moda Circular | Ropa americana lista para usar",
    description:
      "Moda circular con estilo: prendas únicas seleccionadas y listas para usar.",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Retela Moda Circular",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Retela Moda Circular | Ropa americana lista para usar",
    description:
      "Descubre prendas únicas en Retela Moda Circular. Compra directo por Instagram.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
