import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { fontVariablesClassName } from "@/lib/theme/fonts";
import { buildThemeCss, themeChromeColors } from "@/lib/theme/css";
import { APPEARANCE_COOKIE, appearanceAttributes, parseAppearance } from "@/lib/theme/preferences";
import { ServiceWorkerRegistrar } from "@/components/pwa/service-worker-registrar";
import "@/styles/base.css";
import "@/styles/components.css";
import "@/styles/shell.css";
import "@/styles/decor.css";

export const metadata: Metadata = {
  title: { default: "Projeto Zero", template: "%s · Projeto Zero" },
  description:
    "Planner digital para organizar agenda, tarefas, hábitos, metas, anotações e finanças em um só lugar.",
  applicationName: "Projeto Zero",
  appleWebApp: { capable: true, title: "Projeto Zero", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  robots: { index: false, follow: false },
};

const THEME_CSS = buildThemeCss();

export async function generateViewport(): Promise<Viewport> {
  const appearance = parseAppearance((await cookies()).get(APPEARANCE_COOKIE)?.value);
  const chrome = themeChromeColors(appearance.theme);
  return {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    themeColor:
      appearance.mode === "auto"
        ? [
            { media: "(prefers-color-scheme: light)", color: chrome.light },
            { media: "(prefers-color-scheme: dark)", color: chrome.dark },
          ]
        : appearance.mode === "dark"
          ? chrome.dark
          : chrome.light,
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const appearance = parseAppearance((await cookies()).get(APPEARANCE_COOKIE)?.value);
  return (
    <html lang="pt-BR" className={fontVariablesClassName} {...appearanceAttributes(appearance)}>
      <head>
        <style id="pz-themes" dangerouslySetInnerHTML={{ __html: THEME_CSS }} />
      </head>
      <body>
        <a className="skip-link" href="#conteudo">
          Pular para o conteúdo
        </a>
        {children}
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}
