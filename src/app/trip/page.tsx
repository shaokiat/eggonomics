"use client";

import Link from "next/link";
import { useData } from "../data";
import { useApp } from "@/lib/app";
import { Receipt } from "../receipt";
import { Back, btnInk, btnLine, NoPlan } from "../ui";

export default function Trip() {
  const { note } = useData();
  const [app] = useApp();
  if (!app) return null;
  const { plan } = app;
  if (!plan) return <NoPlan />;

  return (
    <div className="-mx-5 -mt-5 -mb-28 flex min-h-dvh flex-col gap-4 bg-sage px-4 py-5">
      <Back href="/" label="Back to week">One trip. Done.</Back>

      <Receipt plan={plan} as="h1" />

      <p className="text-center text-[11px] text-ink/70">{note}</p>
      <div className="mt-auto grid grid-cols-2 gap-2">
        <Link href="/compare" className={btnLine}>Compare stores</Link>
        <Link href="/prep" className={btnInk}>Start cooking</Link>
      </div>
    </div>
  );
}
