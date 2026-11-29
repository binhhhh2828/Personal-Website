import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../../globals.css";
import "../main-theme.css";
import { isMainLocale, localeLabels, mainLocales } from "@/config/i18n";
import { getMainDict } from "@/config/main-i18n";
import { getProfile } from "@/config/profile";
import { site } from "@/config/site";
import { Document } from "@/components/layout/document";
import { GlobalNav } from "@/components/layout/global-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { EasterEggs } from "@/components/effects/easter-eggs";

/** Personal site, in Vietnamese (served at the root via proxy.ts), English (/en) and Chinese (/zh). */
export const dynamicParams = false;

export function generateStaticParams() {
  return mainLocales.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#07191C" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return {
    metadataBase: new URL(site.mainUrl),
    title: { default: site.name, template: `%s — ${site.name}` },
    description: isMainLocale(lang) ? getMainDict(lang).siteDescription : site.description,
    authors: [{ name: site.name, url: site.mainUrl }],
  };
}

export default async function MainLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isMainLocale(lang)) notFound();
  const t = getMainDict(lang);

  return (
    <Document lang={localeLabels[lang].tag} skipLabel={t.skip}>
      <GlobalNav from="main" lang={lang} sticky />
      <main id="main" data-personal-site className="flex-1">
        {children}
      </main>
      <SiteFooter from="main" lang={lang} />
      <EasterEggs {...getProfile(lang).secrets} />
    </Document>
  );
}
