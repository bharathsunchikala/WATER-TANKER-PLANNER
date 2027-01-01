import { Slot } from "@radix-ui/react-slot";
import * as Dialog from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { twMerge } from "tailwind-merge";
import { clsx } from "clsx";
import { X } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useT } from "../locales";

const variants = cva(
  "btn inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:opacity-50",
  {
    variants: {
      variant: { default: "primary", outline: "outlined", ghost: "ghost", danger: "danger", soft: "soft" },
    },
    defaultVariants: { variant: "default" },
  },
);
type Props = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof variants> & { asChild?: boolean };
export function Button({ className, variant, asChild, ...props }: Props) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={twMerge(clsx(variants({ variant }), className))} {...props} />;
}
export function Modal({
  title,
  close,
  children,
  wide = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const t = useT();
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content aria-describedby={undefined} className={"modal stack " + (wide ? "wide" : "")}>
          <div className="between">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close className="iconbtn" aria-label={t("close")}>
              <X />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Stat({ title, value }: { title: string; value: ReactNode }) {
  return (
    <div className="stat card">
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}
