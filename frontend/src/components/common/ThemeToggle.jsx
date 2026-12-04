import { FaMoon, FaSun } from "react-icons/fa";
import Button from "./Button";
import Tooltip from "./Tooltip";
import { useTheme } from "../../theme/useTheme";

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";
  const nextTheme = isDark ? "light" : "dark";
  const label = `Switch to ${nextTheme} theme`;

  return (
    <Tooltip content={label} placement="bottom">
      <Button
        variant="custom"
        size="none"
        type="button"
        aria-label={label}
        aria-pressed={isDark}
        onClick={() => setTheme(nextTheme)}
        className="relative inline-flex h-8 w-14 shrink-0 items-center rounded-full bg-surface-subtle p-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-focus"
      >
        <span
          aria-hidden="true"
          className={`theme-toggle-thumb absolute left-1 top-1 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-surface-raised text-brand-text shadow-md transition-transform duration-300 ease-in-out motion-reduce:transition-none ${
            isDark ? "translate-x-6" : ""
          }`}
        >
          <FaSun
            className={`theme-toggle-icon absolute text-sm transition-all duration-200 motion-reduce:transition-none ${
              isDark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
            }`}
          />
          <FaMoon
            className={`theme-toggle-icon absolute text-sm transition-all duration-200 motion-reduce:transition-none ${
              isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
            }`}
          />
        </span>
      </Button>
    </Tooltip>
  );
};

export default ThemeToggle;
