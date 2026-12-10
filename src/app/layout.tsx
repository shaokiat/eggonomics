import type { Metadata } from "next";
import { Suspense } from "react";
import { Bricolage_Grotesque, IBM_Plex_Mono, Inter } from "next/font/google";
import { DataProvider } from "./data";
import { TabBar } from "./tab-bar";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "600"] });

export const metadata: Metadata = {
  title: "Eggonomics: a week of protein, one supermarket trip",
  description:
    "Set your protein goal and budget. Eggonomics plans your week from real Sheng Siong and FairPrice prices, in one shopping trip, using every pack you buy.",
  openGraph: { title: "Eggonomics", description: "A week of protein. One supermarket trip. Zero wasted packs." },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${bricolage.variable} ${plexMono.variable} antialiased`}>
      <body>
        <Suspense>
          <main className="mx-auto flex min-h-screen-fit max-w-[430px] flex-col gap-4 px-5 pt-5 pb-28">
            <DataProvider>{children}</DataProvider>
          </main>
          <TabBar />
        </Suspense>
      </body>
    </html>
  );
}
