import Link from "next/link";
import type { ReactNode } from "react";

export const btn = "flex min-h-13 items-center justify-center rounded-[14px] px-4 text-[15px] font-semibold text-center";
export const btnInk = `${btn} bg-ink text-paper`;
export const btnLine = `${btn} border-[1.5px] border-ink`;
export const card = "rounded-2xl border-[1.5px] border-ink bg-paper";

const PILL = { green: "bg-green text-paper", sage: "bg-sage", ink: "bg-ink text-paper", line: "border-[1.5px] border-ink" };

export function Pill({ tone = "line", children }: { tone?: keyof typeof PILL; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${PILL[tone]}`}>{children}</span>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="text-xs font-semibold uppercase tracking-[1.2px] text-ink/70">{children}</div>;
}

export function Title({ eyebrow, children }: { eyebrow?: ReactNode; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h1 className="text-3xl font-extrabold leading-[1.05] tracking-tight md:text-[40px]">{children}</h1>
    </div>
  );
}

export function Back({ href, label, children }: { href: string; label: string; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <Link href={href} aria-label={label} className="flex size-11 items-center justify-center rounded-xl border-[1.5px] border-ink bg-paper">
        <Icon d="M15 18l-6-6 6-6" />
      </Link>
      <div className="text-sm font-semibold text-ink/70">{children}</div>
    </div>
  );
}

export function Icon({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export const CHECK = "M5 12l5 5L20 7";
export const ALERT = "M12 8v5M12 17h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z";

export function NoPlan() {
  return (
    <>
      <Title eyebrow="No plan yet">Pack your week first.</Title>
      <Link href="/goals" className={btnInk}>Set goals</Link>
    </>
  );
}
