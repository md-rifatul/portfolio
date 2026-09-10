import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DynamicFavicon from "@/components/DynamicFavicon";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });
const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://rifatulism.vercel.app"),
  title: {
    default: "Rifatul Islam — Software Engineer & Full-Stack Developer",
    template: "%s | Rifatul Islam",
  },
  description:
    "Personal portfolio and technical blog of Rifatul Islam featuring software architecture projects, skills, and engineering insights.",
  keywords: [
    "Software Engineer",
    ".NET Developer",
    "ASP.NET Core",
    "Clean Architecture",
    "Full Stack Developer",
    "Next.js Portfolio",
    "Rifatul Islam",
  ],
  authors: [{ name: "Rifatul Islam", url: "https://rifatulism.vercel.app" }],
  creator: "Rifatul Islam",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://rifatulism.vercel.app",
    siteName: "Rifatul Islam — Portfolio",
    title: "Rifatul Islam — Software Engineer & Full-Stack Developer",
    description:
      "Explore software architecture projects, clean code systems, and engineering insights by Rifatul Islam.",
    images: [
      {
        url: "/avatar.jpg",
        width: 800,
        height: 800,
        alt: "Rifatul Islam",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rifatul Islam — Software Engineer & Full-Stack Developer",
    description:
      "Explore software architecture projects, clean code systems, and engineering insights by Rifatul Islam.",
    images: ["/avatar.jpg"],
    creator: "@mdrifatulislam",
  },
  icons: {
    icon: [
      { url: "/avatar.jpg" },
      { url: "/avatar.jpg", type: "image/jpeg" },
    ],
    apple: "/avatar.jpg",
    shortcut: "/avatar.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark scroll-smooth ${inter.variable} ${mono.variable} ${serif.variable}`}>
      <body className="font-sans bg-[#030712] text-slate-100 antialiased min-h-screen flex flex-col selection:bg-emerald-500/20 selection:text-emerald-300 relative">
        <DynamicFavicon />
        {/* Subtle global ambient background gradients */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-emerald-500/10 via-teal-500/5 to-transparent blur-3xl opacity-70" />
          <div className="absolute top-1/3 -right-60 w-96 h-96 bg-emerald-600/5 blur-3xl rounded-full" />
          <div className="absolute bottom-1/4 -left-60 w-96 h-96 bg-teal-600/5 blur-3xl rounded-full" />
        </div>
        <Navbar />
        <main className="flex-1 relative z-10">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
