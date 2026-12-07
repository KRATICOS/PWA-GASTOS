import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toast } from "@/components/Toast";

const inter = Inter({ subsets: ["latin"] });

export const viewport: Viewport = {
  themeColor: "#0f172a",
};

export const metadata: Metadata = {
  title: "Gestión de Gastos PWA",
  description:
    "Cartera digital personal para registrar ingresos y gastos, trabajar offline y recibir alertas de presupuesto.",
  icons: [
    { rel: "icon", type: "image/svg+xml", url: "/icon.svg" },
    { rel: "apple-touch-icon", url: "/icon-192.svg" },
  ],
  manifest: "/manifest.json",
  openGraph: {
    title: "Gestión de Gastos PWA",
    description:
      "Cartera digital personal para registrar ingresos y gastos, trabajar offline y recibir alertas de presupuesto.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={inter.className}>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
        <meta
          name="apple-mobile-web-app-title"
          content="Gastos PWA"
        />
        <meta
          name="mobile-web-app-capable"
          content="yes"
        />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="bg-slate-50 min-h-screen">
        <Toast />
        {children}
        <script
          id="sw-register"
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js')
                    .then((reg) => console.log('SW registrado:', reg.scope))
                    .catch((err) => console.error('Error al registrar SW:', err));
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
