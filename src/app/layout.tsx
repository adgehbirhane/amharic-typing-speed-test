import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import '@fontsource/noto-serif-ethiopic/ethiopic-400.css';
import '@fontsource/menbere/ethiopic-400.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/roboto-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import './globals.css';
import { SkipLink } from '@/components/layout/SkipLink';
import { ThemeProvider, themeInitScript } from '@/components/ThemeProvider';
import { LookSettings } from '@/components/app/LookSettings';
import { AccountSync } from '@/components/account/AccountSync';
import { lookInitScript } from '@/lib/options';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { AchievementToaster } from '@/components/achievements/AchievementToaster';
import { ServiceWorker } from '@/components/app/ServiceWorker';
import { OfflineStatus } from '@/components/app/OfflineStatus';
import { SITE_URL } from '@/lib/site';

const abyssinicaSIL = localFont({
  src: '../../public/fonts/AbyssinicaSIL-Regular.ttf',
  variable: '--font-amharic',
  display: 'swap',
});

const notoSansEthiopic = localFont({
  src: '../../public/fonts/NotoSansEthiopic-VariableFont.ttf',
  variable: '--font-ethiopic',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#faf7f1' },
    { media: '(prefers-color-scheme: dark)', color: '#181c22' },
  ],
};

export const metadata: Metadata = {
  applicationName: 'አማርኛን እንጻፍ',
  appleWebApp: { capable: true, title: 'አማርኛን እንጻፍ', statusBarStyle: 'black-translucent' },
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: '/' },
  title: {
    default: 'አማርኛን እንጻፍ · Amharic Typing Test',
    template: '%s · አማርኛን እንጻፍ',
  },
  description:
    'Free Amharic typing speed test. Measure your words per minute and accuracy in Amharic or English, and practise with typing games.',
  keywords: ['amharic typing test', 'amharic typing', 'የአማርኛ መተየብ', 'typing speed', 'wpm', 'ethiopia', 'fidel'],
  openGraph: {
    title: 'አማርኛን እንጻፍ · Amharic Typing Test',
    description: 'Measure and improve your Amharic typing speed.',
    type: 'website',
    url: SITE_URL,
    siteName: 'አማርኛን እንጻፍ',
  },
  twitter: { card: 'summary_large_image', title: 'አማርኛን እንጻፍ · Amharic Typing Test', description: 'Measure and improve your Amharic typing speed.' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="am" data-theme="tilet" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: lookInitScript }} />
      </head>
      <body className={`${abyssinicaSIL.variable} ${notoSansEthiopic.variable} antialiased`}>
        <ThemeProvider>
          <SkipLink />
          <div className="flex min-h-screen flex-col">
            <Header />
            <main id="main" tabIndex={-1} className="flex-1 outline-none">
              {children}
            </main>
            <Footer />
          </div>
          <AchievementToaster />
          <ServiceWorker />
          <OfflineStatus />
          <LookSettings />
          <AccountSync />
        </ThemeProvider>
      </body>
    </html>
  );
}
