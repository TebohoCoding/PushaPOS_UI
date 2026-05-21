import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";

interface AppLogoProps {
  name?: string;
  subtitle?: string;
  brandColor?: string;
  compact?: boolean;
}

export function AppLogo({
  name = "PushaPOS",
  subtitle = "Restaurant OS",
  brandColor,
  compact = false,
}: AppLogoProps) {
  return (
    <Link
      className={cn(
        "flex items-center gap-3 transition-opacity hover:opacity-90",
        compact && "gap-2",
      )}
      to="/"
    >
      <div
        className="flex size-11 items-center justify-center rounded-2xl text-white shadow-glow"
        style={{
          background:
            brandColor ??
            "linear-gradient(135deg, rgba(201,110,50,1) 0%, rgba(157,82,31,1) 100%)",
        }}
      >
        <Sparkles className="size-5" />
      </div>
      <div className="space-y-0.5">
        <p className="font-display text-xl leading-none tracking-tight">{name}</p>
        {!compact && (
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
            {subtitle}
          </p>
        )}
      </div>
    </Link>
  );
}

