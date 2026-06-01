import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Header from '../components/shared/Header';
import Sidebar from '../components/shared/Sidebar';
import ApiKeyModal from '../components/shared/ApiKeyModal';

const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Hyperparameter Playground — Interactive LLM Lab',
  description: 'Interactive LLM parameter sandbox and token sampling pipeline visualizer.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased dark`}
    >
      <body className="h-full flex flex-col bg-[#020617] text-[#f8fafc]">
        {/* Universal Top Header */}
        <Header />

        {/* Workspace Shell */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Side Navigation panel */}
          <Sidebar />

          {/* Primary Interactive Board */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-gradient-to-br from-[#020617] to-[#040815]">
            {children}
          </main>
        </div>

        {/* Global API Key Configuration Modal */}
        <ApiKeyModal />
      </body>
    </html>
  );
}
