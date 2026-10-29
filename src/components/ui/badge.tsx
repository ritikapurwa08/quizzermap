import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-amber-500/40 bg-amber-500/20 text-amber-300 shadow-sm",
        secondary:
          "border-slate-700 bg-slate-800 text-slate-300",
        destructive:
          "border-rose-500/40 bg-rose-500/20 text-rose-300 shadow-sm",
        success:
          "border-emerald-500/40 bg-emerald-500/20 text-emerald-300 shadow-sm",
        outline: "text-foreground border-border",
        fort: "border-amber-600/50 bg-amber-950/80 text-amber-200",
        temple: "border-orange-600/50 bg-orange-950/80 text-orange-200",
        water: "border-sky-600/50 bg-sky-950/80 text-sky-200",
        culture: "border-purple-600/50 bg-purple-950/80 text-purple-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
