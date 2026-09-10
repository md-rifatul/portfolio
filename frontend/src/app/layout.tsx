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

export async function generateMetadata(): Promise<Metadata> {
  const defaultAvatar = "https://rifatul.vercel.app/avatar.jpg";
  let avatarUrl = defaultAvatar;
  let fullName = "Rifatul Islam";
  let title = "Software Engineer & Full-Stack Developer";
  let bio =
    "Explore the portfolio, projects, software engineering insights, and tech stack of Rifatul Islam (.NET & Full-Stack Developer).";

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
    const res = await fetch(`${apiUrl}/profile`, { next: { revalidate: 60 } });
    if (res.ok) {
      const data = await res.json();
      if (data?.fullName) fullName = data.fullName;
      if (data?.title) title = data.title;
      if (data?.bio) bio = data.bio;
      if (data?.profileImageUrl && data.profileImageUrl.trim() !== "") {
        avatarUrl = data.profileImageUrl.trim();
      }
    }
  } catch {
    // Graceful fallback to default values if API is temporarily unavailable
  }

  const metaTitle = `${fullName} — ${title}`;

  return {
    metadataBase: new URL("https://rifatul.vercel.app"),
    title: {
      default: metaTitle,
      template: `%s | ${fullName}`,
    },
    description: bio,
    keywords: [
      fullName,
      "Software Engineer",
      ".NET Developer",
      "ASP.NET Core",
      "Clean Architecture",
      "Full Stack Developer",
      "Next.js Portfolio",
      "React",
      "TypeScript",
    ],
    authors: [{ name: fullName, url: "https://rifatul.vercel.app" }],
    creator: fullName,
    publisher: fullName,
    alternates: {
      canonical: "https://rifatul.vercel.app",
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: "https://rifatul.vercel.app",
      siteName: `${fullName} Portfolio`,
      title: metaTitle,
      description: bio,
      images: [
        {
          url: avatarUrl,
          secureUrl: avatarUrl,
          width: 800,
          height: 800,
          alt: `${fullName} - ${title}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: bio,
      images: [avatarUrl],
      creator: "@mdrifatulislam",
    },
    icons: {
      icon: [
        { url: avatarUrl },
      ],
      apple: avatarUrl,
      shortcut: avatarUrl,
    },
  };
}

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
