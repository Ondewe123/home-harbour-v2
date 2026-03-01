import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Home Harbour",
  description: "Your smart household inventory manager",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${poppins.variable} font-sans antialiased text-white bg-gray-900 min-h-screen flex flex-col`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <nav className="sticky top-0 z-50 bg-gray-900 border-b border-gray-800 shadow-sm p-4 text-white flex justify-between items-center">
            <div className="font-bold text-lg text-gold-500 tracking-wider">HOME HARBOUR</div>
            <div className="flex gap-4 font-medium text-sm">
              <a href="/" className="hover:text-gold-400 transition-colors">Dashboard</a>
              <a href="/scan" className="hover:text-gold-400 transition-colors">Scan Receipt</a>
            </div>
          </nav>
          <main className="flex-1 overflow-x-hidden">
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
