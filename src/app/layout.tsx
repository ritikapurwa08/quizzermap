import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Rajasthan Visual Study Atlas | 41-District Map Platform',
  description:
    'Desktop-first modular visual study and revision atlas for Rajasthan Geography, History, Art & Culture, and Polity on the 41-district map.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hi" className="h-full antialiased">
      <body className="h-full w-full bg-[#070C14] text-slate-100 selection:bg-amber-500 selection:text-slate-950 overflow-hidden">
        {children}
      </body>
    </html>
  );
}
