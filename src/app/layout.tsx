import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Error Message Translator — Plain-English Error Decoder & Fix Guide",
  description:
    "Paste a scary compiler or runtime error to get a plain-English explanation, culprit stack line, before/after code fix, and step-by-step checklist.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('emt_theme');
                  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  if (stored === 'dark' || (!stored && prefersDark)) {
                    document.documentElement.classList.add('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-[#f7f6f2] text-stone-900 transition-colors duration-200 dark:bg-[#0d1117] dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}
