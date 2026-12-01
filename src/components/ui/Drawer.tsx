import { ReactNode, useEffect, useRef } from "react";

/* The overlay panel (Phase 2): the atlas's modal pattern is a
   drawer from the right edge over a dimmed page, used for the
   floating fighter card. Escape or a click on the backdrop closes
   it. The panel scrolls on its own; the page behind does not move
   it. Reduced motion turns the slide into a plain appearance. */
export default function Drawer({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  /* Focus management (Phase 4): opening moves focus into the
     panel, closing hands it back to whatever opened the drawer,
     so keyboard readers are never dropped on the body. */
  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    return () => {
      restoreRef.current?.focus?.();
      restoreRef.current = null;
    };
  }, [open ]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={label}>
      <button
        aria-label="Close panel"
        onClick={onClose}
        className="animate-fade-in absolute inset-0 h-full w-full cursor-default bg-night/70"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="animate-drawer-in absolute right-0 top-0 h-full w-[min(92vw,400px)] overflow-y-auto p-3"
      >
        {children}
      </div>
    </div>
  );
}
