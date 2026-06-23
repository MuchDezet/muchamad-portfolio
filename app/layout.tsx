import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import MenuController from "./components/frontweb/MenuController";
import Nav from "./components/frontweb/Nav";
import { TransitionProvider } from "./components/frontweb/TransitionContext";
import Cta from "./components/frontweb/Cta";
import Footer from "./components/frontweb/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Muchamad Dzaki",
  description: "Muchamad Dzaki",
  icons: {
    icon: {
      url: '/img/photo/daneen.png',
      type: 'image/png',
      sizes: '96x96',
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col font-sans">
        <TransitionProvider>
          <Nav />
          {children}
          <Cta />
          <Footer />
          <MenuController />
        </TransitionProvider>
      </body>
    </html>
  );
}