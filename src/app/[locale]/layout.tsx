import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "../globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { PwaRegister } from "@/components/PwaRegister";
import { Analytics } from "@/components/Analytics";
import { GTM_ID } from "@/lib/analytics";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PriceTicker } from "@/components/PriceTicker";
import { getMarketPrices } from "@/lib/market";
import { BottomTabBar } from "@/components/BottomTabBar";
import { WhatsappButton } from "@/components/WhatsappButton";
import { SITE_URL, company, sameAs } from "@/lib/company";
import { LOCALES, OG_LOCALE, BCP47, toLocale, type Locale } from "@/locales/config";
import { languageAlternates, robotsFor } from "@/lib/seo";

// Este es el layout raíz (patrón oficial de i18n de Next 16: app/[lang]/layout).
// Así <html lang> sale correcto desde el servidor en /es y /en, sin depender de JS.
// La raíz "/" la resuelve proxy.ts redirigiendo al idioma del navegador.

// Fuentes alojadas en el repo: con next/font/google el build dependía de la
// descarga desde Google y fallaba de forma intermitente en Railway.
const outfit = localFont({
  src: "../fonts/outfit-latin-wght-normal.woff2",
  variable: "--font-outfit",
  weight: "100 900",
  display: "swap",
});

const inter = localFont({
  src: "../fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

// Verificación de Google Search Console vía token (alternativa al TXT DNS).
// Variable de entorno GOOGLE_SITE_VERIFICATION en Railway (solo el valor del token).
const googleSiteVerification = process.env.GOOGLE_SITE_VERIFICATION;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Los márgenes seguros (notch, barra de gestos) se manejan con env(safe-area-inset-*) en globals.css
  viewportFit: "cover",
  // La franja superior (ticker) es azul oscuro; la barra de estado combina en modo standalone.
  themeColor: "#0f172a",
};

// Las páginas se regeneran cada 5 min (ISR) para que el ticker del HTML traiga
// precios recientes. Se declara aquí además del fetch: si el backend no responde
// durante el build, la página igual se regenera en producción.
export const revalidate = 300;

// Prerenderiza /es, /en y /ja en build (no hay cookies()/headers() en el árbol).
// Las rutas hijas que consultan la API (blog) siguen siendo dinámicas/ISR.
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

const KEYWORDS = {
  es: [
    "café pergamino Perú", "comprar café pergamino VRAEM", "acopio de café VRAEM",
    "cacao CCN-51 Perú", "cacao corriente VRAEM", "proveedor de cacao Perú",
    "maquila de café Perú", "maquila de cacao Perú", "servicio de tostado por encargo",
    "licor de cacao por encargo", "chocolate marca blanca Perú", "marca privada café",
    "café y cacao Ayacucho", "exportación café verde Perú", "trazabilidad EUDR cooperativas",
    "maquila de licor de cacao", "tostado de cacao por encargo", "fabricante de chocolate para marcas",
    "café marca propia Perú",
  ],
  en: [
    "Peru parchment coffee", "buy green coffee VRAEM", "Peruvian coffee supplier",
    "CCN-51 cocoa Peru", "bulk cocoa Peru supplier", "cocoa beans Peru FOB Callao",
    "toll roasting Peru", "cocoa toll processing Peru", "private label chocolate Peru",
    "cocoa liquor supplier Peru", "VRAEM coffee and cocoa", "EUDR traceability Peru",
    "private label coffee Peru", "white label cocoa products", "cocoa liquor toll manufacturing",
    "small batch cocoa roasting service", "contract coffee roasting Peru", "cocoa nibs supplier Peru",
  ],
  ja: [
    "ペルー コーヒー 生豆", "ペルー産 カカオ豆", "カカオ豆 輸入 ペルー", "生豆 卸 ペルー",
    "スペシャルティコーヒー 生豆 ペルー", "カカオマス 受託加工", "コーヒー 受託焙煎 ペルー",
    "チョコレート OEM ペルー", "EUDR 対応 カカオ", "VRAEM コーヒー",
  ],
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const title = `${company.name} | ${company.tagline[locale]}`;
  const description = company.metaDescription[locale];
  const url = `${SITE_URL}/${locale}`;

  return {
    metadataBase: new URL(SITE_URL),
    // `default` para la home; las páginas internas devuelven solo su título y
    // la plantilla agrega la marca (antes `absolute` anulaba la plantilla).
    title: { default: title, template: `%s | ${company.name}` },
    description,
    keywords: KEYWORDS[locale],
    robots: robotsFor(locale),
    applicationName: company.name,
    authors: [{ name: company.legalName }],
    alternates: {
      canonical: url,
      languages: languageAlternates(""),
    },
    openGraph: {
      title,
      description,
      url,
      siteName: company.name,
      locale: OG_LOCALE[locale],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    ...(googleSiteVerification ? { verification: { google: googleSiteVerification } } : {}),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const locale: Locale = toLocale((await params).locale);
  const prices = await getMarketPrices();

  const org = {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: company.legalName,
    alternateName: company.name,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
    image: `${SITE_URL}/${locale}/opengraph-image`,
    description: company.description[locale],
    email: company.email.general,
    ...(company.phone ? { telephone: company.phone } : {}),
    ...(company.ruc ? { taxID: company.ruc } : {}),
    ...(company.foundedYear ? { foundingDate: String(company.foundedYear) } : {}),
    address: {
      "@type": "PostalAddress",
      ...(company.address.street ? { streetAddress: company.address.street } : {}),
      ...(company.address.locality ? { addressLocality: company.address.locality } : {}),
      addressRegion: company.address.region,
      addressCountry: company.address.country,
      ...(company.address.postalCode ? { postalCode: company.address.postalCode } : {}),
    },
    ...(company.geo ? { geo: { "@type": "GeoCoordinates", latitude: company.geo.lat, longitude: company.geo.lng } } : {}),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        name: "Ventas Perú",
        email: company.email.es,
        ...(company.phone ? { telephone: company.phone } : {}),
        availableLanguage: ["es"],
        areaServed: "PE",
      },
      {
        "@type": "ContactPoint",
        contactType: "sales",
        name: "International sales",
        email: company.email.en,
        ...(company.phone ? { telephone: company.phone } : {}),
        availableLanguage: ["en", "es"],
        areaServed: "Worldwide",
      },
    ],
    areaServed: ["PE", "Worldwide"],
    knowsAbout: [
      "parchment coffee", "green coffee sourcing", "CCN-51 cocoa", "cocoa trading",
      "coffee toll processing", "cocoa toll processing", "cocoa liquor", "cocoa nibs", "couverture", "private label chocolate", "private label coffee", "EUDR compliance", "VRAEM", "Peru agricultural exports",
    ],
    ...(sameAs.length ? { sameAs } : {}),
  };

  // Oficina / planta física en Ayacucho: refuerza la entidad local en Google
  // (se complementa con el Google Business Profile cuando exista).
  const localBusiness = {
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#ayacucho`,
    name: company.name,
    url: `${SITE_URL}/${locale}`,
    image: `${SITE_URL}/${locale}/opengraph-image`,
    ...(company.phone ? { telephone: company.phone } : {}),
    email: company.email.general,
    address: org.address,
    ...(company.geo ? { geo: { "@type": "GeoCoordinates", latitude: company.geo.lat, longitude: company.geo.lng } } : {}),
    parentOrganization: { "@id": `${SITE_URL}/#organization` },
    ...(sameAs.length ? { sameAs } : {}),
  };

  const website = {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: company.name,
    inLanguage: [BCP47[locale]],
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  // Modelado como Service (no Product): es un acopiador/comercializador B2B sin
  // precio fijo ni catálogo minorista. Un `Product` sin offers/review/aggregateRating
  // se marca como inválido en el informe "Fragmentos de productos" de Search Console.
  const products = [
    {
      "@type": "Service",
      "@id": `${SITE_URL}/#supply-coffee`,
      name: locale === "es" ? "Abastecimiento de café pergamino del VRAEM" : "VRAEM parchment coffee sourcing",
      serviceType: locale === "es" ? "Acopio y comercialización de café pergamino en volumen" : "Bulk parchment coffee sourcing and trading",
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: ["PE", "Worldwide"],
      description:
        locale === "es"
          ? `Café pergamino en volumen del VRAEM (Ayacucho, Perú). Humedad 11–12%, sacos de yute 69 kg. Venta EXW Ayacucho / entrega Lima; exportación como café oro vía casa exportadora (FOB Callao). Hasta ${company.stats.coffeeTonsPerYear} TM/año.`
          : `Bulk parchment coffee from the VRAEM (Ayacucho, Peru). 11–12% moisture, 69 kg jute bags. Sold EXW Ayacucho / delivered Lima; exported as green coffee via export house (FOB Callao). Up to ${company.stats.coffeeTonsPerYear} MT/year.`,
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/#supply-cocoa`,
      name: locale === "es" ? "Abastecimiento de cacao CCN-51 y corriente del VRAEM" : "VRAEM CCN-51 and common cocoa sourcing",
      serviceType: locale === "es" ? "Acopio y comercialización de cacao en grano" : "Cocoa bean sourcing and trading",
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: ["PE", "Worldwide"],
      description:
        locale === "es"
          ? `Cacao CCN-51 y cacao corriente / mezcla regional del VRAEM. Humedad < 7,5%, fermentación verificada, sacos de yute 64 kg. Hasta ${company.stats.cocoaTonsPerYear} TM/año.`
          : `CCN-51 and common / regional-blend cocoa from the VRAEM. < 7.5% moisture, verified fermentation, 64 kg jute bags. Up to ${company.stats.cocoaTonsPerYear} MT/year.`,
    },
  ];

  const service = {
    "@type": "Service",
    "@id": `${SITE_URL}/#toll-processing`,
    name: locale === "es" ? "Maquila de café y cacao" : "Coffee and cocoa toll processing",
    serviceType:
      locale === "es"
        ? "Tostado de café y cacao, nibs, licor, pasta y chocolate por encargo; pilado, polvo y empaque con plantas aliadas"
        : "Toll roasting of coffee and cocoa, nibs, liquor, paste and chocolate; hulling, powder and packaging via partner plants",
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: ["PE", "Worldwide"],
    url: `${SITE_URL}/${locale}/maquila`,
    description:
      locale === "es"
        ? `Planta propia con habilitación sanitaria en Ayacucho. Tostado de café desde ${company.plant.coffeeRoasterKgBatch} kg; tostado de cacao (${company.plant.cocoaRoasterKgBatch} kg/lote), nibs, licor, pasta y chocolate desde ${company.plant.refinerKgBatch} kg. Plantas aliadas para pilado, polvo de cacao, empaque y volumen.`
        : `Own sanitary-licensed plant in Ayacucho. Coffee roasting from ${company.plant.coffeeRoasterKgBatch} kg; cocoa roasting (${company.plant.cocoaRoasterKgBatch} kg/batch), nibs, liquor, paste and chocolate from ${company.plant.refinerKgBatch} kg. Partner plants for hulling, cocoa powder, packaging and volume.`,
  };

  const jsonLd = { "@context": "https://schema.org", "@graph": [org, localBusiness, website, ...products, service] };

  return (
    <html lang={locale} className={`${outfit.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#fbfbfa] text-[#14181a]">
        {GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="Google Tag Manager"
            />
          </noscript>
        )}
        <AuthProvider>
          <PwaRegister />
          <Analytics locale={locale} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
          <div className="sticky top-0 z-50 w-full">
            <PriceTicker locale={locale} initialPrices={prices} />
            <Header />
          </div>
          <main className="flex-grow flex flex-col">{children}</main>
          <WhatsappButton />
          <BottomTabBar />
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
