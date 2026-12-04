import { useId, useState } from "react";
import { createPortal } from "react-dom";

import formatOrderStatus from "../../utils/formatOrderStatus";
import { formatCurrency } from "../../utils/formatCurrency";

const ORDER_STATUS_COLORS = {
  "Order Placed": "--color-brand-primary",
  Packed: "--color-warning-strong",
  Shipped: "--color-info-strong",
  "Out For Delivery": "--color-accent-strong",
  Delivered: "--color-success-strong",
  Cancelled: "--color-danger-strong",
};

const DONUT_RADIUS = 42;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

const useChartTooltip = () => {
  const tooltipId = useId();
  const [tooltip, setTooltip] = useState(null);

  const showTooltip = (event, title, detail) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const pointerX = Number.isFinite(event.clientX)
      ? event.clientX
      : bounds.left + bounds.width / 2;
    const pointerY = Number.isFinite(event.clientY)
      ? event.clientY
      : bounds.top + bounds.height / 2;
    const maxLeft = Math.max(8, window.innerWidth - 228);
    const maxTop = Math.max(8, window.innerHeight - 80);

    setTooltip({
      title,
      detail,
      left: Math.max(8, Math.min(pointerX + 12, maxLeft)),
      top: Math.max(8, Math.min(pointerY + 12, maxTop)),
    });
  };

  const tooltipElement = tooltip
    ? createPortal(
        <div
          id={tooltipId}
          role="tooltip"
          className="pointer-events-none fixed z-[9999] max-w-56 rounded-lg bg-action-secondary px-3 py-2 text-xs text-on-strong shadow-lg"
          style={{ left: tooltip.left, top: tooltip.top }}
        >
          <p className="font-semibold">{tooltip.title}</p>
          <p className="mt-1 text-content-inverse">{tooltip.detail}</p>
        </div>,
        document.body
      )
    : null;

  return {
    tooltipId,
    showTooltip,
    hideTooltip: () => setTooltip(null),
    tooltipElement,
  };
};

export const OrderStatusDonut = ({ data }) => {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const { tooltipId, showTooltip, hideTooltip, tooltipElement } =
    useChartTooltip();
  const segments = data
    .filter((item) => item.count > 0)
    .reduce((result, item) => {
      const length = (item.count / total) * DONUT_CIRCUMFERENCE;
      const previous = result[result.length - 1];
      const offset = previous ? previous.offset + previous.length : 0;
      return [...result, { ...item, length, offset }];
    }, []);

  return (
    <div className="flex flex-col items-center gap-6 p-5 sm:flex-row">
      <svg
        viewBox="0 0 120 120"
        role="img"
        aria-label={`Order status distribution for ${total} orders`}
        className="h-48 w-48 shrink-0"
      >
        <circle
          cx="60"
          cy="60"
          r={DONUT_RADIUS}
          fill="none"
          stroke="rgb(var(--color-surface-subtle))"
          strokeWidth="16"
        />
        {segments.map((segment) => (
          <circle
            key={segment.status}
            cx="60"
            cy="60"
            r={DONUT_RADIUS}
            fill="none"
            stroke={`rgb(var(${ORDER_STATUS_COLORS[segment.status] || "--color-content-muted"}))`}
            strokeWidth="16"
            strokeDasharray={`${segment.length} ${DONUT_CIRCUMFERENCE - segment.length}`}
            strokeDashoffset={-segment.offset}
            transform="rotate(-90 60 60)"
            tabIndex="0"
            role="img"
            aria-describedby={tooltipId}
            aria-label={`${formatOrderStatus(segment.status)}: ${segment.count} orders`}
            className="chart-data-point cursor-pointer"
            onPointerEnter={(event) =>
              showTooltip(
                event,
                formatOrderStatus(segment.status),
                `${segment.count} orders · ${((segment.count / total) * 100).toFixed(1)}%`
              )
            }
            onPointerMove={(event) =>
              showTooltip(
                event,
                formatOrderStatus(segment.status),
                `${segment.count} orders · ${((segment.count / total) * 100).toFixed(1)}%`
              )
            }
            onPointerLeave={hideTooltip}
            onFocus={(event) =>
              showTooltip(
                event,
                formatOrderStatus(segment.status),
                `${segment.count} orders · ${((segment.count / total) * 100).toFixed(1)}%`
              )
            }
            onBlur={hideTooltip}
          />
        ))}
        <text
          x="60"
          y="57"
          textAnchor="middle"
          fill="rgb(var(--color-content-primary))"
          fontSize="24"
          fontWeight="700"
          pointerEvents="none"
        >
          {total}
        </text>
        <text
          x="60"
          y="73"
          textAnchor="middle"
          fill="rgb(var(--color-content-muted))"
          fontSize="8"
          pointerEvents="none"
        >
          Total orders
        </text>
      </svg>

      <ul className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
        {data.map((item) => (
          <li
            key={item.status}
            className="flex min-w-0 items-center justify-between gap-3 text-sm"
          >
            <span className="flex min-w-0 items-center gap-2 text-content-secondary">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: `rgb(var(${ORDER_STATUS_COLORS[item.status] || "--color-content-muted"}))`,
                }}
              />
              <span className="truncate">{formatOrderStatus(item.status)}</span>
            </span>
            <span className="font-semibold tabular-nums text-content-primary">
              {item.count}
            </span>
          </li>
        ))}
      </ul>
      {tooltipElement}
    </div>
  );
};

const formatAxisCurrency = (value) => {
  const compactValue = new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
  return `₹${compactValue}`;
};

export const RevenueOverviewChart = ({ data }) => {
  const { tooltipId, showTooltip, hideTooltip, tooltipElement } =
    useChartTooltip();
  const width = 680;
  const height = 260;
  const plot = { left: 76, right: 660, top: 18, bottom: 210 };
  const maximumRevenue = Math.max(
    ...data.map((item) => Number(item.revenue)),
    0
  );
  const chartMaximum = maximumRevenue || 1;
  const points = data.map((item, index) => {
    const x =
      data.length > 1
        ? plot.left + (index * (plot.right - plot.left)) / (data.length - 1)
        : (plot.left + plot.right) / 2;
    const revenue = Number(item.revenue);
    const y =
      plot.bottom - (revenue / chartMaximum) * (plot.bottom - plot.top);
    return { ...item, x, y, revenue };
  });
  const linePoints = points.map(({ x, y }) => `${x},${y}`).join(" ");
  const areaPoints = points.length
    ? `${points[0].x},${plot.bottom} ${linePoints} ${points[points.length - 1].x},${plot.bottom}`
    : "";
  const ticks = Array.from({ length: 5 }, (_, index) => {
    const fraction = index / 4;
    return {
      y: plot.bottom - fraction * (plot.bottom - plot.top),
      value: chartMaximum * fraction,
    };
  });

  return (
    <div className="p-4 sm:p-5">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Revenue over the last six months, excluding cancelled orders"
        className="h-auto w-full overflow-visible"
      >
        {ticks.map((tick) => (
          <g key={tick.y}>
            <line
              x1={plot.left}
              y1={tick.y}
              x2={plot.right}
              y2={tick.y}
              stroke="rgb(var(--color-divider))"
              strokeDasharray="3 4"
            />
            <text
              x={plot.left - 10}
              y={tick.y + 4}
              textAnchor="end"
              fill="rgb(var(--color-content-muted))"
              fontSize="11"
            >
              {formatAxisCurrency(tick.value)}
            </text>
          </g>
        ))}
        {areaPoints && (
          <polygon
            points={areaPoints}
            fill="rgb(var(--color-brand-primary) / 0.12)"
          />
        )}
        {linePoints && (
          <polyline
            points={linePoints}
            fill="none"
            stroke="rgb(var(--color-brand-primary))"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {points.map((point) => (
          <g key={point.month}>
            <circle
              cx={point.x}
              cy={point.y}
              r="4.5"
              fill="rgb(var(--color-surface))"
              stroke="rgb(var(--color-brand-primary))"
              strokeWidth="3"
              tabIndex="0"
              role="img"
              aria-describedby={tooltipId}
              aria-label={`${point.label} revenue: ${formatCurrency(point.revenue)}`}
              className="chart-data-point cursor-pointer"
              onPointerEnter={(event) =>
                showTooltip(
                  event,
                  point.label,
                  `Revenue: ${formatCurrency(point.revenue)}`
                )
              }
              onPointerMove={(event) =>
                showTooltip(
                  event,
                  point.label,
                  `Revenue: ${formatCurrency(point.revenue)}`
                )
              }
              onPointerLeave={hideTooltip}
              onFocus={(event) =>
                showTooltip(
                  event,
                  point.label,
                  `Revenue: ${formatCurrency(point.revenue)}`
                )
              }
              onBlur={hideTooltip}
            >
              <title>
                {point.label}: {formatCurrency(point.revenue)}
              </title>
            </circle>
            <text
              x={point.x}
              y={plot.bottom + 27}
              textAnchor="middle"
              fill="rgb(var(--color-content-muted))"
              fontSize="11"
            >
              {point.label}
            </text>
          </g>
        ))}
      </svg>
      {tooltipElement}
    </div>
  );
};
