import type { Metadata } from 'next';
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { CampaignProvider } from '@/components/CampaignProvider';
import { AppShell } from '@/components/AppShell';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  weight: ['400', '500', '600', '700'],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta-sans',
  weight: ['400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  title: 'Hero Kids Campaign Studio',
  description:
    'Local-first Markdown & AI Dungeon Master Studio for Hero Kids — cohesive art, custom house rules, interactive maps, and print-on-command tabletop prep.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased bg-parchment text-ink min-h-screen">
        <CampaignProvider>
          <AppShell>{children}</AppShell>
        </CampaignProvider>
      </body>
    </html>
  );
}
