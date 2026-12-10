import type { Metadata } from "next";
import { Suspense } from "react";
import { Bricolage_Grotesque, IBM_Plex_Mono, Inter } from "next/font/google";
import { DataProvider } from "./data";
import { Sidebar, TabBar } from "./tab-bar";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "600"] });

export const metadata: Metadata = {
  title: "Eggonomics",
  description: "A week of meals from one grocery trip in Singapore.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${bricolage.variable} ${plexMono.variable} antialiased`}>
      <body>
        <Suspense>
          <div className="md:flex">
            <Sidebar />
            {/* screens with a desktop design mark themselves with data-wide; the rest stay a phone-width column */}
            <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col gap-4 px-5 pt-5 pb-28 md:has-[[data-wide]]:max-w-[1200px] md:has-[[data-wide]]:gap-6 md:has-[[data-wide]]:px-10 md:has-[[data-wide]]:pt-9 md:has-[[data-wide]]:pb-10">
              <DataProvider>{children}</DataProvider>
            </main>
          </div>
          <TabBar />
        </Suspense>
      </body>
    </html>
  );
}
