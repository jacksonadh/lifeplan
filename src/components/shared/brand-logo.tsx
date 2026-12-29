import { cn } from "@/lib/utils";
import { APP_NAME, BRAND_NAME } from "@/lib/constants";

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ compact = false, className }: BrandLogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 17L9.5 11.5L13 15L20 7"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15 7H20V12"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="4" cy="17" r="1.5" fill="currentColor" />
        </svg>
      </div>
      {!compact ? (
        <div className="flex flex-col leading-none">
          <span className="text-base font-bold tracking-tight">{APP_NAME}</span>
          <span className="mt-0.5 text-[11px] font-medium text-muted-foreground">
            {BRAND_NAME}
          </span>
        </div>
      ) : null}
    </div>
  );
}
