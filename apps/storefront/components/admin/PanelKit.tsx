"use client";

import type { ReactNode } from "react";
import { formatFaNumber } from "../../lib/format";
import { statusTone, type StatusTone } from "../../lib/admin-labels";

/**
 * Shared building blocks for every backoffice tab: one heading block, the three
 * async states (loading / empty / failed) and status presentation. A tab that
 * has nothing to show still tells the operator what the section is, why it is
 * empty and what to do next — it never renders a bare one-line message.
 * Styles: apps/storefront/styles/pages/admin.css.
 */

export interface PanelHeaderProps {
  /** DOM id of the heading; the page focuses it when the operator switches tabs. */
  id: string;
  title: string;
  description?: string;
  /** Records the panel is showing right now; leave out until they are loaded. */
  count?: number;
  /** Primary actions of the tab (create, export, refresh …). */
  actions?: ReactNode;
}

/**
 * <PanelHeader id="erp-panel-title" title="سفارش‌ها و ارسال" description="…" count={orders?.items.length} />
 */
export function PanelHeader({ id, title, description, count, actions }: PanelHeaderProps) {
  return (
    <header className="dv-bo-panel-head">
      <div className="dv-bo-panel-head__text">
        <h2 id={id} className="dv-bo-panel-title" tabIndex={-1}>
          {title}
        </h2>
        {description ? <p className="dv-bo-panel-desc">{description}</p> : null}
      </div>
      {count !== undefined || actions ? (
        <div className="dv-bo-panel-head__side">
          {count !== undefined ? (
            <span className="dv-bo-panel-count">{formatFaNumber(count)} مورد</span>
          ) : null}
          {actions}
        </div>
      ) : null}
    </header>
  );
}

/** Announced politely while the tab's request is in flight. `what` completes «در حال دریافت …». */
export function PanelLoading({ what }: { what: string }) {
  return (
    <div className="dv-bo-state" role="status" aria-live="polite">
      <span className="dv-bo-state__spinner" aria-hidden="true" />
      <p className="dv-bo-state__text">در حال دریافت {what}…</p>
    </div>
  );
}

export interface PanelEmptyProps {
  title: string;
  /** Why it is empty / what happens next. */
  description?: string;
  /** The way forward: a link to the public form, a create button … */
  action?: ReactNode;
}

export function PanelEmpty({ title, description, action }: PanelEmptyProps) {
  return (
    <div className="dv-bo-state dv-bo-state--empty">
      <svg
        className="dv-bo-state__icon"
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
        <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
      </svg>
      <h3 className="dv-bo-state__title">{title}</h3>
      {description ? <p className="dv-bo-state__text">{description}</p> : null}
      {action ? <div className="dv-bo-state__action">{action}</div> : null}
    </div>
  );
}

export interface PanelErrorProps {
  message: string;
  onRetry: () => void;
}

export function PanelError({ message, onRetry }: PanelErrorProps) {
  return (
    <div className="dv-bo-state dv-bo-state--error" role="alert">
      <svg
        className="dv-bo-state__icon"
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </svg>
      <h3 className="dv-bo-state__title">دریافت اطلاعات ناموفق بود</h3>
      <p className="dv-bo-state__text">{message}</p>
      <div className="dv-bo-state__action">
        <button type="button" className="dv-bo-btn dv-bo-btn-primary" onClick={onRetry}>
          تلاش دوباره
        </button>
      </div>
    </div>
  );
}

export interface StatusChipProps {
  /** Raw status value (also the accessible name when `label` is given). */
  value: string;
  /** Persian label; defaults to the raw value. */
  label?: string;
  /** Defaults to {@link statusTone} of `value`. */
  tone?: StatusTone;
}

export function StatusChip({ value, label, tone }: StatusChipProps) {
  const text = label ?? value;
  return (
    <span className={`dv-bo-status dv-bo-status--${tone ?? statusTone(value)}`}>
      {text === value ? text : (
        <>
          {text}
          <span className="dv-bo-status__raw" dir="ltr">
            {value}
          </span>
        </>
      )}
    </span>
  );
}

export interface FilterOption {
  value: string;
  label: string;
  /** Records behind this option; shown when known. */
  count?: number;
}

export interface FilterChipsProps {
  /** Accessible name of the group, e.g. «فیلتر وضعیت». */
  label: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
}

/** Single-choice filter rendered as pressed-state chips (one control, no page reload). */
export function FilterChips({ label, options, value, onChange }: FilterChipsProps) {
  return (
    <div className="dv-bo-filter" role="group" aria-label={label}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            className={`dv-bo-filter__chip${active ? " is-active" : ""}`}
            aria-pressed={active}
            onClick={() => onChange(option.value)}
          >
            {option.label}
            {option.count !== undefined ? (
              <span className="dv-bo-filter__count">{formatFaNumber(option.count)}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
