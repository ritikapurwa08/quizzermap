import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Rajasthan Visual Study Atlas | Precision Cartography Platform',
  description:
    'Minimalist pure-white Rajasthan 41-district precision SVG study atlas with partial/directional clipPath fills, external callouts, river/circuit builders, and MS Word 300 DPI export.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hi" className="h-full antialiased">
      <body className="h-full w-full bg-white text-slate-900 selection:bg-amber-200 selection:text-slate-950 overflow-hidden">
        {children}
      </body>
    </html>
  );
}
