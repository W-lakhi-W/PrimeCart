import { FaBoxOpen } from "react-icons/fa";
import formatOrderStatus from "../../utils/formatOrderStatus";

export const PageHeading = ({ eyebrow, title, description, action }) => (
  <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div>
      {eyebrow && (
        <p className="text-xs font-bold capitalize tracking-[0.18em] text-brand-strong">
          {eyebrow}
        </p>
      )}
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-content-primary sm:text-3xl">
        {title}
      </h1>
      {description && <p className="mt-2 max-w-2xl text-sm text-content-muted">{description}</p>}
    </div>
    {action}
  </div>
);

export const Panel = ({ title, subtitle, action, children, className = "" }) => (
  <section className={`rounded-2xl border border-border bg-card shadow-sm ${className}`}>
    {(title || subtitle || action) && (
      <div className="flex flex-col gap-3 border-b border-divider px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {title && <h2 className="font-semibold text-content-primary">{title}</h2>}
          {subtitle && <p className="mt-1 text-sm text-content-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    {children}
  </section>
);

export const MetricCard = ({ label, value, note, icon: Icon, tone = "orange" }) => {
  const tones = {
    orange: {
      card: "border-brand-soft bg-brand-subtle",
      icon: "bg-brand-soft text-brand-strong",
      value: "text-brand-strong",
    },
    blue: {
      card: "border-info-soft bg-info-subtle",
      icon: "bg-info-soft text-info-strong",
      value: "text-info-strong",
    },
    green: {
      card: "border-success-border bg-success-subtle",
      icon: "bg-success-soft text-success-strong",
      value: "text-success-strong",
    },
    purple: {
      card: "border-border bg-accent-subtle",
      icon: "bg-accent-soft text-accent-strong",
      value: "text-accent-strong",
    },
  };
  const colors = tones[tone] || tones.orange;

  return (
    <div className={`rounded-2xl border p-5 shadow-sm ${colors.card}`}>
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-content-muted">{label}</p>
        <span className={`rounded-xl p-3 ${colors.icon}`}>
          <Icon />
        </span>
      </div>
      <p className={`mt-4 text-3xl font-bold tracking-tight ${colors.value}`}>
        {value}
      </p>
      {note && <p className="mt-1 text-xs text-content-muted">{note}</p>}
    </div>
  );
};

export const StatusPill = ({ status }) => {
  const tone =
    status === "Delivered" || status === "Resolved"
      ? "bg-success-subtle text-success-strong"
      : status === "Cancelled"
        ? "bg-danger-subtle text-danger-strong"
        : status === "In Progress" || status === "Shipped" || status === "Out For Delivery"
          ? "bg-info-subtle text-info-strong"
          : "bg-warning-subtle text-warning-strong";
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>
      {formatOrderStatus(status)}
    </span>
  );
};

export const EmptyNotice = ({ title, message }) => (
  <div className="px-6 py-14 text-center">
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-subtle text-content-subtle">
      <FaBoxOpen />
    </div>
    <h3 className="mt-4 font-semibold text-content-primary">{title}</h3>
    <p className="mx-auto mt-1 max-w-md text-sm text-content-muted">{message}</p>
  </div>
);

