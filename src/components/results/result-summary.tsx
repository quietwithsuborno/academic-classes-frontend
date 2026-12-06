import Link from "next/link";

export type ResultSummaryData = {
  attempted: { value: string; label: string };
  average: { value: string; label: string };
  /** লিডারবোর্ডে কততম; চাপলে D-07 */
  leaderboard: { value: string; label: string; href: string };
};

const cardClass = "flex min-w-0 flex-1 flex-col gap-0.5 rounded-xl border bg-card px-3.5 py-3";
const valueClass = "text-[22px] leading-[1.1] font-bold lg:text-[26px]";
const labelClass = "text-[13px] text-muted-foreground";

// রেজাল্টের ছোট ৩টি সারাংশ (RS-B01): পরীক্ষা দিয়েছ, গড় নম্বর, লিডারবোর্ডে কততম (link)। বাছাই করা কোর্সের।
export function ResultSummary({ data }: { data: ResultSummaryData }) {
  return (
    <div className="flex gap-2 lg:gap-3">
      <div className={cardClass}>
        <span className={valueClass}>{data.attempted.value}</span>
        <span className={labelClass}>{data.attempted.label}</span>
      </div>
      <div className={cardClass}>
        <span className={valueClass}>{data.average.value}</span>
        <span className={labelClass}>{data.average.label}</span>
      </div>
      <Link
        href={data.leaderboard.href}
        className={`${cardClass} transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
      >
        <span className={valueClass}>{data.leaderboard.value}</span>
        <span className={labelClass}>
          {data.leaderboard.label} <span aria-hidden="true">→</span>
        </span>
      </Link>
    </div>
  );
}
