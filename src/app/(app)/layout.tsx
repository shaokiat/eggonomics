import { Suspense, type ReactNode } from "react";
import { DataProvider } from "./data";
import { TabBar } from "./tab-bar";

/** The app screens: a phone-width column, zoomed a little on desktop. */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="phone">
      <Suspense>
        <main className="mx-auto flex min-h-screen-fit max-w-[430px] flex-col gap-4 px-5 pt-5 pb-28">
          <DataProvider>{children}</DataProvider>
        </main>
        <TabBar />
      </Suspense>
    </div>
  );
}
