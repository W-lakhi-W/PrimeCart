import { useEffect, useId } from "react";
import { createPortal } from "react-dom";

const sizeClasses = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
};

const Modal = ({
  children,
  contentClassName = "",
  description,
  footer,
  isOpen,
  size = "md",
  title,
}) => {
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-overlay/60 p-3 sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={`flex h-fit max-h-[calc(100vh-1.5rem)] w-full ${sizeClasses[size] ?? sizeClasses.md} flex-col overflow-hidden rounded-2xl bg-card shadow-2xl sm:max-h-[calc(100vh-3rem)]`}
      >
        <header className="shrink-0 border-b border-divider bg-card px-4 py-4 sm:px-5">
          <h2 id={titleId} className="text-xl font-bold">
            {title}
          </h2>
          {description && (
            <p id={descriptionId} className="mt-1 text-sm text-content-muted">
              {description}
            </p>
          )}
        </header>
        <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${contentClassName}`}>
          {children}
        </div>
        {footer && (
          <footer className="flex shrink-0 justify-end gap-3 border-t border-divider bg-card px-4 py-3 sm:px-5">
            {footer}
          </footer>
        )}
      </section>
    </div>,
    document.body
  );
};

export default Modal;
