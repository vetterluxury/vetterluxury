import type { Metadata } from 'next';
import { Cinzel, Playfair_Display, Cormorant_Garamond, Montserrat, Prata } from 'next/font/google';
import './globals.css';
import TabAttention from '@/components/TabAttention';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import SocialButtons from '@/components/SocialButtons';
import Providers from '@/components/Providers';
import GoogleAnalytics from '@/components/GoogleAnalytics';

const cinzel = Cinzel({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-cinzel' });
const playfair = Playfair_Display({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-playfair' });
const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['300', '400', '500'], variable: '--font-cormorant' });
// Fonte do título da marca (troque aqui e em tailwind.config.ts para usar outra)
const prata = Prata({ subsets: ['latin'], weight: '400', variable: '--font-prata' });
const montserrat = Montserrat({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--font-montserrat' });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.vetterluxury.com.br';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Vetter Luxury | Lingeries Exclusivas de Luxo',
    template: '%s | Vetter Luxury',
  },
  // Ícone da loja (aparece na aba do navegador e nos resultados do Google).
  // O Google pede imagens quadradas em múltiplos de 48 px.
  icons: {
    icon: [
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  description:
    'Descubra a Vetter Luxury, referência em lingeries exclusivas que unem elegância, sensualidade e sofisticação. Uma experiência premium para mulheres que valorizam qualidade, autoestima e exclusividade.',
  openGraph: {
    title: 'Vetter Luxury | Lingeries Exclusivas de Luxo',
    description: 'Luxo, exclusividade e feminilidade em cada detalhe.',
    url: siteUrl,
    siteName: 'Vetter Luxury',
    locale: 'pt_BR',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Vetter Luxury' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vetter Luxury | Lingeries Exclusivas de Luxo',
    description: 'Luxo, exclusividade e feminilidade em cada detalhe.',
    images: ['/og-image.jpg'],
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  robots: { index: true, follow: true },
};

// Dados estruturados: ajudam o Google a entender o nome da marca e o endereço oficial do site.
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'Vetter Luxury',
      alternateName: ['VetterLuxury', 'Vetter Luxury Lingerie'],
      inLanguage: 'pt-BR',
    },
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'Vetter Luxury',
      url: siteUrl,
      logo: `${siteUrl}/logo-vetter.png`,
      email: 'vetterluxury@vetterluxury.com.br',
      sameAs: [
        'https://instagram.com/vetterluxury',
        'https://www.linkedin.com/company/vetterluxury/',
        'https://br.pinterest.com/vetterluxury/',
      ],
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${cinzel.variable} ${playfair.variable} ${cormorant.variable} ${montserrat.variable} ${prata.variable}`}>
      <body className="font-body font-light text-ink bg-champagne">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <TabAttention />
        <Providers>
          <Header />
          <main>{children}</main>
          <Footer />
          <WhatsAppButton />
          <SocialButtons />
        </Providers>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
