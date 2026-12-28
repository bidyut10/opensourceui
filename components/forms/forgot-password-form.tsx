"use client";

import {
  forwardRef,
  useCallback,
  useId,
  useState,
  type ComponentPropsWithoutRef,
  type FormEvent,
  type ReactNode,
  type SVGProps,
} from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const AUTOFILL_CLEAR =
  "[&:-webkit-autofill]:[-webkit-background-clip:text] [&:-webkit-autofill:hover]:[-webkit-background-clip:text] [&:-webkit-autofill:focus]:[-webkit-background-clip:text] [&:-webkit-autofill]:[-webkit-text-fill-color:#171717] [&:-webkit-autofill]:[box-shadow:none] [&:-webkit-autofill]:caret-neutral-900 [&:-webkit-autofill]:[transition:background-color_999999s_ease-in-out_0s]";

function MailDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="2.25"
        y="4"
        width="13.5"
        height="10"
        rx="2.2"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M3.1 5.65L8.25 9.1C8.7 9.4 9.3 9.4 9.75 9.1L14.9 5.65"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ValidCheckDuotoneIcon({
  reducedMotion,
  className,
}: {
  reducedMotion: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <circle cx="8" cy="8" r="6.25" fill="currentColor" fillOpacity="0.14" />
      <motion.path
        d="M5.25 8.15L7.1 10L10.85 6.1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.26, ease: EASE_OUT }}
      />
    </svg>
  );
}

function SuccessMailBadgeIcon({
  reducedMotion,
  className,
}: {
  reducedMotion: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <circle cx="20" cy="20" r="18" fill="currentColor" fillOpacity="0.12" />
      <circle cx="20" cy="20" r="13" fill="currentColor" fillOpacity="0.14" />
      <motion.path
        d="M14 20.5L18.1 24.6L26.5 15.8"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{
          duration: reducedMotion ? 0 : 0.42,
          delay: reducedMotion ? 0 : 0.1,
          ease: EASE_OUT,
        }}
      />
    </svg>
  );
}

function AlertDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="8"
        cy="8"
        r="6.25"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M8 5.1V8.35"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="8" cy="10.75" r="0.8" fill="currentColor" />
    </svg>
  );
}

function ChevronLeftIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M9.75 4.25L6 8L9.75 11.75"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M6.25 4.25L10 8L6.25 11.75"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SpinnerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeOpacity="0.24"
        strokeWidth="1.8"
      />
      <path
        d="M14 8A6 6 0 0 0 8 2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MorphButtonLabel({
  text,
  reducedMotion,
}: {
  text: string;
  reducedMotion: boolean;
}) {
  return (
    <span className="relative inline-grid items-center justify-items-center overflow-hidden">
      <AnimatePresence mode="sync" initial={false}>
        <motion.span
          key={text}
          initial={
            reducedMotion ? false : { opacity: 0, y: 5, filter: "blur(3px)" }
          }
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -5, filter: "blur(3px)" }
          }
          transition={{ duration: reducedMotion ? 0 : 0.22, ease: EASE_OUT }}
          className="col-start-1 row-start-1 whitespace-nowrap"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

type FormLinkProps = Readonly<{
  href: string;
  className?: string;
  children: ReactNode;
}>;

function isPlaceholderHref(href: string): boolean {
  return !href || href === "#";
}

function FormLink({ href, className, children }: FormLinkProps) {
  if (isPlaceholderHref(href)) {
    return (
      <button type="button" className={cn("cursor-pointer", className)}>
        {children}
      </button>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export type ForgotPasswordFormProps = Readonly<
  {
    title?: string;
    subtitle?: string;
    submitLabel?: string;
    successTitle?: string;
    successMessage?: string;
    backLabel?: string;
    backHref?: string;
    submitErrorMessage?: string;
    loading?: boolean;
    onSubmit?: (email: string) => void | Promise<void>;
  } & Omit<
    ComponentPropsWithoutRef<"form">,
    "onSubmit" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
  >
>;

export const ForgotPasswordForm = forwardRef<
  HTMLDivElement,
  ForgotPasswordFormProps
>(function ForgotPasswordForm(
  {
    className,
    title = "Reset your password",
    subtitle = "Enter the email linked to your account and we'll send a reset link.",
    submitLabel = "Send reset link",
    successTitle = "Check your inbox",
    successMessage = "If an account exists for that email, you'll receive reset instructions shortly.",
    backLabel = "Back to sign in",
    backHref = "/components/login-form",
    submitErrorMessage = "We couldn't send the reset email. Please try again.",
    loading = false,
    onSubmit,
    onReset,
    ...props
  },
  ref,
) {
  const formId = useId();
  const reducedMotion = Boolean(useReducedMotion());

  const [email, setEmail] = useState("");
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [pasteKey, setPasteKey] = useState(0);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [sentTo, setSentTo] = useState("");

  const busy = loading || submitting;
  const emailValid = EMAIL_RE.test(email.trim());

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (busy || success) return;

      const trimmed = email.trim();
      if (!trimmed) {
        setError("Email is required.");
        setShakeKey((prev) => prev + 1);
        return;
      }
      if (!EMAIL_RE.test(trimmed)) {
        setError("Enter a valid email address.");
        setShakeKey((prev) => prev + 1);
        return;
      }

      setError("");
      setSubmitError("");
      setSubmitting(true);
      try {
        await onSubmit?.(trimmed);
        setSentTo(trimmed);
        setSuccess(true);
      } catch {
        setSubmitError(submitErrorMessage);
      } finally {
        setSubmitting(false);
      }
    },
    [busy, email, onSubmit, submitErrorMessage, success],
  );

  const handleReset = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      onReset?.(event);
      if (event.defaultPrevented) return;
      setEmail("");
      setError("");
      setSubmitError("");
    },
    [onReset],
  );

  return (
    <div
      ref={ref}
      data-slot="forgot-password-form"
      data-success={success || undefined}
      className={cn("w-full max-w-md font-sans", className)}
    >
      <AnimatePresence mode="wait" initial={false}>
        {success ? (
          <motion.div
            key="success"
            role="status"
            aria-live="polite"
            initial={
              reducedMotion ? false : { opacity: 0, y: 10, filter: "blur(4px)" }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, filter: "blur(4px)" }
            }
            transition={{
              duration: reducedMotion ? 0.12 : 0.34,
              ease: EASE_OUT,
            }}
            className="rounded-[28px] bg-white p-4 shadow-[0_22px_50px_-16px_rgba(15,23,42,0.09),0_4px_14px_-3px_rgba(15,23,42,0.045),0_1px_2px_rgba(15,23,42,0.03)] md:rounded-[26px] md:p-8"
          >
            <SuccessMailBadgeIcon
              reducedMotion={reducedMotion}
              className="mb-4 h-11 w-11 text-emerald-600"
            />
            <h2 className="text-[22px] leading-tight font-semibold tracking-[-0.025em] text-neutral-950">
              {successTitle}
            </h2>
            <p className="mt-2.5 text-[13.5px] leading-relaxed text-neutral-500">
              {successMessage}
            </p>
            {sentTo ? (
              <div className="mt-4 flex items-center gap-2.5 rounded-[12px] bg-[#F4F3EF] px-3.5 py-2.5">
                <MailDuotoneIcon className="h-4 w-4 shrink-0 text-neutral-600" />
                <span className="truncate font-mono text-[12px] text-neutral-800">
                  {sentTo}
                </span>
              </div>
            ) : null}
            <FormLink
              href={backHref}
              className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-neutral-700 transition-colors duration-150 hover:text-neutral-950"
            >
              <ChevronLeftIcon className="h-3.5 w-3.5" />
              <span>{backLabel}</span>
            </FormLink>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={handleSubmit}
            onReset={handleReset}
            aria-busy={busy}
            initial={false}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, filter: "blur(4px)" }
            }
            transition={{
              duration: reducedMotion ? 0.1 : 0.24,
              ease: EASE_OUT,
            }}
            className="rounded-[28px] bg-white p-4 shadow-[0_22px_50px_-16px_rgba(15,23,42,0.09),0_4px_14px_-3px_rgba(15,23,42,0.045),0_1px_2px_rgba(15,23,42,0.03)] md:rounded-[26px] md:p-8"
            {...props}
          >
            <FormLink
              href={backHref}
              className="mb-5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-neutral-500 transition-colors duration-150 hover:text-neutral-950"
            >
              <ChevronLeftIcon className="h-3.5 w-3.5" />
              <span>{backLabel}</span>
            </FormLink>

            <div className="mb-7">
              <h2 className="text-[22px] leading-tight font-semibold tracking-[-0.025em] text-neutral-950">
                {title}
              </h2>
              <p className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-neutral-500">
                {subtitle}
              </p>
            </div>

            <div>
              <label
                htmlFor={`${formId}-email`}
                className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-neutral-800"
              >
                Email address
              </label>

              <motion.div
                animate={
                  !reducedMotion && error && shakeKey > 0
                    ? { x: [0, -4, 3.5, -2, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.28, ease: EASE_OUT }}
                className={cn(
                  "relative flex h-11 items-center overflow-hidden rounded-[12px] transition-[background-color,box-shadow] duration-200",
                  error
                    ? "bg-red-50/90 shadow-[0_6px_20px_-10px_rgba(239,68,68,0.18)]"
                    : focused
                      ? "bg-white shadow-[0_12px_30px_-12px_rgba(15,23,42,0.14),0_2px_8px_-2px_rgba(15,23,42,0.06)]"
                      : "bg-[#F4F3EF] hover:bg-[#EEECE6]",
                  busy && "opacity-65",
                )}
              >
                {!reducedMotion && pasteKey > 0 && (
                  <motion.span
                    key={pasteKey}
                    aria-hidden="true"
                    initial={{ x: "-120%", opacity: 0 }}
                    animate={{ x: "220%", opacity: [0, 0.7, 0] }}
                    transition={{ duration: 0.44, ease: EASE_OUT }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-20 -skew-x-20 bg-gradient-to-r from-transparent via-neutral-900/[0.06] to-transparent"
                  />
                )}

                <MailDuotoneIcon
                  className={cn(
                    "pointer-events-none ml-3.5 h-4 w-4 shrink-0 transition-colors duration-200",
                    error
                      ? "text-red-500"
                      : focused
                        ? "text-neutral-900"
                        : "text-neutral-400",
                  )}
                />

                <input
                  id={`${formId}-email`}
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  disabled={busy}
                  value={email}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `${formId}-email-error` : undefined}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  onPaste={() => setPasteKey((prev) => prev + 1)}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSubmitError("");
                    if (error) setError("");
                  }}
                  className={cn(
                    "h-full min-w-0 flex-1 bg-transparent px-2.5 text-base text-neutral-900 outline-none placeholder:text-neutral-400 disabled:cursor-not-allowed md:text-sm",
                    AUTOFILL_CLEAR,
                  )}
                  placeholder="you@company.com"
                />

                <AnimatePresence initial={false}>
                  {emailValid && !error ? (
                    <motion.span
                      key="email-ok"
                      initial={reducedMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="mr-3 flex shrink-0 items-center text-emerald-600"
                    >
                      <ValidCheckDuotoneIcon
                        reducedMotion={reducedMotion}
                        className="h-4 w-4"
                      />
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </motion.div>

              <AnimatePresence initial={false}>
                {error ? (
                  <motion.p
                    key="err"
                    id={`${formId}-email-error`}
                    role="alert"
                    initial={
                      reducedMotion
                        ? false
                        : { opacity: 0, y: -4, filter: "blur(2px)" }
                    }
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -3, filter: "blur(2px)" }
                    }
                    transition={{
                      duration: reducedMotion ? 0 : 0.2,
                      ease: EASE_OUT,
                    }}
                    className="mt-1.5 flex items-center gap-1.5 text-[12px] text-red-600"
                  >
                    <AlertDuotoneIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>{error}</span>
                  </motion.p>
                ) : null}
              </AnimatePresence>
            </div>

            <AnimatePresence initial={false}>
              {submitError ? (
                <motion.div
                  key="submit-err"
                  role="alert"
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, y: -4, filter: "blur(2px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -4, filter: "blur(2px)" }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.22,
                    ease: EASE_OUT,
                  }}
                  className="mt-5 flex items-start gap-2.5 rounded-[12px] bg-red-50/95 px-3.5 py-2.5 text-[13px] text-red-600"
                >
                  <AlertDuotoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <span>{submitError}</span>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <button
              type="submit"
              disabled={busy}
              className="mt-6 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-neutral-950 px-4 text-[13.5px] font-medium tracking-[-0.01em] text-white transition-[background-color,opacity] duration-200 hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 active:opacity-85 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? <SpinnerIcon className="h-4 w-4 animate-spin" /> : null}
              <MorphButtonLabel
                text={busy ? "Sending…" : submitLabel}
                reducedMotion={reducedMotion}
              />
              {!busy ? <ChevronRightIcon className="h-3.5 w-3.5" /> : null}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
});

ForgotPasswordForm.displayName = "ForgotPasswordForm";
