import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import { createPortal } from "react-dom";

const Tooltip = ({ children, content, placement = "top" }) => {
  const location = useLocation();
  const tooltipId = useId();
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const suppressHoverUntilLeaveRef = useRef(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [interactionLocationKey, setInteractionLocationKey] = useState(location.key);
  const [position, setPosition] = useState(null);
  const isVisible =
    (isHovered || isFocused) &&
    !isDismissed &&
    interactionLocationKey === location.key;
  const child = Children.only(children);

  const dismissTooltip = () => {
    setIsDismissed(true);
    setIsHovered(false);
    setIsFocused(false);
    setInteractionLocationKey(location.key);
  };

  if (!isValidElement(child)) {
    throw new Error("Tooltip requires a single React element as its child.");
  }

  const describedBy = [child.props["aria-describedby"], tooltipId]
    .filter(Boolean)
    .join(" ");
  const currentPlacement = position?.placement ?? placement;
  const tailClass = currentPlacement === "bottom"
    ? "tooltip-tail-up"
    : "tooltip-tail-down";
  const offsetClass = currentPlacement === "bottom"
    ? "translate-y-1"
    : "-translate-y-1";

  useEffect(() => {
    const dismissTooltip = () => {
      setIsHovered(false);
      setIsFocused(false);
      setIsDismissed(true);
    };
    const handleWindowBlur = () => {
      suppressHoverUntilLeaveRef.current = true;
      dismissTooltip();
    };
    const handleWindowFocus = () => {
      suppressHoverUntilLeaveRef.current =
        triggerRef.current?.matches(":hover") ?? false;
      dismissTooltip();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        suppressHoverUntilLeaveRef.current = true;
      } else {
        suppressHoverUntilLeaveRef.current =
          triggerRef.current?.matches(":hover") ?? false;
      }
      dismissTooltip();
    };

    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("focus", handleWindowFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("focus", handleWindowFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  useLayoutEffect(() => {
    if (!isVisible) return undefined;

    const updatePosition = () => {
      const trigger = triggerRef.current?.getBoundingClientRect();
      const tooltip = tooltipRef.current?.getBoundingClientRect();
      if (!trigger || !tooltip) return;

      const gap = 4;
      const padding = 8;
      const roomAbove = trigger.top;
      const roomBelow = window.innerHeight - trigger.bottom;
      let nextPlacement = placement;

      if (
        placement === "top" &&
        roomAbove < tooltip.height + gap + padding &&
        roomBelow >= tooltip.height + gap + padding
      ) {
        nextPlacement = "bottom";
      } else if (
        placement === "bottom" &&
        roomBelow < tooltip.height + gap + padding &&
        roomAbove >= tooltip.height + gap + padding
      ) {
        nextPlacement = "top";
      }

      const nextTop =
        nextPlacement === "top"
          ? trigger.top - tooltip.height - gap
          : trigger.bottom + gap;
      const maxTop = window.innerHeight - tooltip.height - padding;
      const top = Math.max(padding, Math.min(nextTop, maxTop));
      const center = trigger.left + trigger.width / 2;
      const maxLeft = window.innerWidth - tooltip.width - padding;
      const left = Math.max(padding, Math.min(center - tooltip.width / 2, maxLeft));
      const tailOffset = Math.max(
        padding,
        Math.min(center - left, tooltip.width - padding)
      );

      setPosition({
        top,
        left,
        tailOffset,
        placement: nextPlacement,
      });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [content, isVisible, placement]);

  return (
    <>
      <span
        ref={triggerRef}
        className="relative inline-flex"
        onMouseEnter={() => {
          if (suppressHoverUntilLeaveRef.current) return;
          setInteractionLocationKey(location.key);
          setIsHovered(true);
          setIsDismissed(false);
        }}
        onMouseLeave={() => {
          suppressHoverUntilLeaveRef.current = false;
          setIsHovered(false);
          if (!isFocused) {
            setIsDismissed(false);
          }
        }}
        onFocusCapture={() => {
          setInteractionLocationKey(location.key);
          setIsFocused(true);
          setIsDismissed(false);
        }}
        onClickCapture={dismissTooltip}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsFocused(false);
            setIsDismissed(false);
          }
        }}
      >
        {cloneElement(child, { "aria-describedby": describedBy })}
      </span>
      {createPortal(
        <span
          ref={tooltipRef}
          id={tooltipId}
          role="tooltip"
          style={{
            top: position?.top ?? 0,
            left: position?.left ?? 0,
            visibility: isVisible && position ? "visible" : "hidden",
            "--tooltip-tail-offset": position
              ? `${position.tailOffset}px`
              : "50%",
          }}
          className={`pointer-events-none fixed left-0 top-0 z-[9999] w-max max-w-[calc(100vw-1rem)] rounded-md bg-action-secondary px-2.5 py-1.5 text-xs font-medium text-on-strong shadow-md transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${
            isVisible && position
              ? "translate-y-0 opacity-100"
              : `${offsetClass} opacity-0`
          } ${tailClass}`}
        >
          {content}
        </span>,
        document.body
      )}
    </>
  );
};

export default Tooltip;
