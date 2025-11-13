import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "I+DENTITY | DIGITAL IDENTITY MARKET",
  description: "Classified digital archive - Identity commodification experiment",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-white overflow-hidden">
        {/* Main document container */}
        <div className="h-screen p-8">
          <div className="w-full max-w-[1600px] h-[calc(100vh-4rem)] mx-auto relative">
            <main className="h-full">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}

