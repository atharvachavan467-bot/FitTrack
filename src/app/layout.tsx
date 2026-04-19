"use client";

import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SocketProvider } from "@/context/socket-context";
import { Toaster } from "@/components/ui/toaster";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { Providers } from "@/context/Providers";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} antialiased dark h-full`}
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#020202" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body className="flex flex-col bg-black text-white selection:bg-primary/30 overflow-x-hidden h-full">
        <div className="fixed inset-0 cyber-grid opacity-20 pointer-events-none z-0" />
        <div className="fixed inset-0 noise-overlay pointer-events-none z-0" />
        
        <Providers>
          <SocketProvider>
            <AnimatePresence mode="wait">
              <motion.main
                key={pathname}
                initial={{ opacity: 0, rotateX: 10, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, rotateX: 0, scale: 1, y: 0 }}
                exit={{ opacity: 0, rotateX: -10, scale: 1.05, y: -20 }}
                transition={{ 
                  type: "spring",
                  stiffness: 100,
                  damping: 20,
                  duration: 0.5 
                }}
                className="relative z-10 flex-1 flex flex-col perspective-1000 h-full"
              >
                {children}
              </motion.main>
            </AnimatePresence>
            <Toaster />
          </SocketProvider>
        </Providers>

        <style jsx global>{`
          .perspective-1000 {
            perspective: 1000px;
          }
        `}</style>
      </body>
    </html>
  );
}
