import * as AvatarPrimitive from "@radix-ui/react-avatar";

import { cn, getInitials } from "@/lib/utils";

const Avatar = ({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>) => (
  <AvatarPrimitive.Root
    className={cn("relative flex size-11 shrink-0 overflow-hidden rounded-2xl", className)}
    {...props}
  />
);

const AvatarImage = ({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>) => (
  <AvatarPrimitive.Image className={cn("aspect-square size-full", className)} {...props} />
);

function AvatarFallback({
  className,
  label,
  ...props
}: React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback> & {
  label?: string;
}) {
  return (
    <AvatarPrimitive.Fallback
      className={cn(
        "flex size-full items-center justify-center rounded-2xl bg-brand-soft text-sm font-semibold text-brand",
        className,
      )}
      {...props}
    >
      {getInitials(label)}
    </AvatarPrimitive.Fallback>
  );
}

export { Avatar, AvatarFallback, AvatarImage };

