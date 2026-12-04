import { useEffect, useId, useRef, useState } from "react";
import { FaCheck, FaChevronDown } from "react-icons/fa";
import Button from "./Button";

export const FilterSearch = ({
  label,
  placeholder,
  value,
  onChange,
  className = "w-full md:w-64",
}) => {
  const inputId = useId();

  return (
    <div className={className}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <input
        id={inputId}
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="form-control mt-0"
      />
    </div>
  );
};

export const FilterSelect = ({
  label,
  value,
  onChange,
  options,
  disabled = false,
  className = "w-full md:w-48",
}) => {
  const selectId = useId();
  const listboxId = `${selectId}-options`;
  const containerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  const selectedIndex = options.findIndex((option) => option.value === value);
  const initialActiveIndex = selectedIndex >= 0 ? selectedIndex : 0;
  const [activeIndex, setActiveIndex] = useState(initialActiveIndex);
  const selectedOption = options[initialActiveIndex];

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  const openListbox = () => {
    if (disabled) return;
    setActiveIndex(initialActiveIndex);
    setIsOpen(true);
  };

  const chooseOption = (index) => {
    const option = options[index];
    if (!option) return;

    onChange(option.value);
    setActiveIndex(index);
    setIsOpen(false);
  };

  const handleKeyDown = (event) => {
    if (disabled || !options.length) return;

    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openListbox();
      }
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((current) => (
        (current + direction + options.length) % options.length
      ));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setActiveIndex(event.key === "Home" ? 0 : options.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      chooseOption(activeIndex);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
    } else if (event.key === "Tab") {
      setIsOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setIsOpen(false);
        }
      }}
    >
      <label id={`${selectId}-label`} htmlFor={selectId} className="sr-only">
        {label}
      </label>
      <Button
        variant="custom"
        size="none"
        id={selectId}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-labelledby={`${selectId}-label`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={
          isOpen && options.length ? `${listboxId}-${activeIndex}` : undefined
        }
        onClick={() => (isOpen ? setIsOpen(false) : openListbox())}
        onKeyDown={handleKeyDown}
        className="form-control mt-0 flex items-center justify-between gap-3 rounded-md text-left disabled:bg-surface-subtle"
      >
        <span className="truncate">{selectedOption?.label ?? label}</span>
        <FaChevronDown
          aria-hidden="true"
          className={`shrink-0 text-xs text-content-subtle transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </Button>
      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={label}
          className="absolute left-0 top-full z-40 mt-2 max-h-60 w-max min-w-full max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-border bg-card p-1.5 shadow-xl sm:max-w-xs"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;

            return (
              <div
                id={`${listboxId}-${index}`}
                key={option.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => chooseOption(index)}
                onMouseDown={(event) => event.preventDefault()}
                onMouseMove={() => setActiveIndex(index)}
                className={`flex min-h-10 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  isSelected
                    ? "bg-brand-soft text-content-primary"
                    : isActive
                      ? "bg-surface-muted text-content-primary"
                      : "text-content-secondary hover:bg-surface-muted hover:text-content-primary"
                }`}
              >
                <span className="max-w-full whitespace-normal break-words">
                  {option.label}
                </span>
                {isSelected && (
                  <FaCheck
                    aria-hidden="true"
                    className="ml-auto shrink-0 text-xs text-brand-text"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
