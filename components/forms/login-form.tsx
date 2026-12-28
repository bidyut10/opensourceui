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

const GOOEY_THUMB = {
  blur: 2.4,
  matrix: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10",
  filterPad: 10,
  travel: 18,
  pressLean: 2,
} as const;

const LEAD_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 22,
  mass: 0.72,
};

const TRAIL_SPRING = {
  type: "spring" as const,
  stiffness: 255,
  damping: 23,
  mass: 0.95,
};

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

function LockDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="3.5"
        y="7.75"
        width="11"
        height="7.5"
        rx="2.2"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M6 7.75V5.75C6 4.09 7.34 2.75 9 2.75C10.66 2.75 12 4.09 12 5.75V7.75"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <circle cx="9" cy="11.5" r="1" fill="currentColor" />
    </svg>
  );
}

function EyeAnimatedDuotoneIcon({
  visible,
  reducedMotion,
  className,
}: {
  visible: boolean;
  reducedMotion: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M2.5 10C4.25 6.6 6.95 4.85 10 4.85C13.05 4.85 15.75 6.6 17.5 10C15.75 13.4 13.05 15.15 10 15.15C6.95 15.15 4.25 13.4 2.5 10Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <circle
        cx="10"
        cy="10"
        r="2.25"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <motion.path
        d="M3.75 3.75L16.25 16.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={false}
        animate={{ pathLength: visible ? 0 : 1, opacity: visible ? 0 : 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.22, ease: EASE_OUT }}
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

type LoginFormValues = Readonly<{
  email: string;
  password: string;
  remember: boolean;
}>;

type LoginFormErrors = Partial<Record<keyof LoginFormValues, string>>;

export type LoginFormProps = Readonly<
  {
    title?: string;
    subtitle?: string;
    submitLabel?: string;
    forgotPasswordLabel?: string;
    forgotPasswordHref?: string;
    signupPrompt?: string;
    signupHref?: string;
    signupLabel?: string;
    submitErrorMessage?: string;
    loading?: boolean;
    onSubmit?: (values: LoginFormValues) => void | Promise<void>;
  } & Omit<ComponentPropsWithoutRef<"form">, "onSubmit">
>;

function validateLogin(values: LoginFormValues): LoginFormErrors {
  const errors: LoginFormErrors = {};
  const email = values.email.trim();
  const password = values.password;

  if (!email) errors.email = "Email is required.";
  else if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";
  if (!password) errors.password = "Password is required.";

  return errors;
}

export const LoginForm = forwardRef<HTMLFormElement, LoginFormProps>(
  function LoginForm(
    {
      className,
      title = "Welcome back",
      subtitle = "Sign in to continue to your account.",
      submitLabel = "Sign in",
      forgotPasswordLabel = "Forgot password?",
      forgotPasswordHref = "/components/forgot-password-form",
      signupPrompt = "Don't have an account?",
      signupHref = "/components/signup-form",
      signupLabel = "Create one",
      submitErrorMessage = "We couldn't sign you in. Please try again.",
      loading = false,
      onSubmit,
      onReset,
      ...props
    },
    ref,
  ) {
    const formId = useId();
    const safeId = formId.replace(/[^a-zA-Z0-9_-]/g, "");
    const gooFilterId = `login-remember-goo-${safeId}`;
    const reducedMotion = Boolean(useReducedMotion());

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(false);
    const [rememberPressed, setRememberPressed] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [focusedField, setFocusedField] = useState<
      "email" | "password" | null
    >(null);
    const [errors, setErrors] = useState<LoginFormErrors>({});
    const [shakeKeys, setShakeKeys] = useState({ email: 0, password: 0 });
    const [pasteKeys, setPasteKeys] = useState({ email: 0, password: 0 });
    const [submitError, setSubmitError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const busy = loading || submitting;
    const emailValid = EMAIL_RE.test(email.trim());

    const baseThumbX = remember ? GOOEY_THUMB.travel : 0;
    const leadThumbX =
      rememberPressed && !busy && !reducedMotion
        ? remember
          ? baseThumbX - GOOEY_THUMB.pressLean
          : baseThumbX + GOOEY_THUMB.pressLean
        : baseThumbX;

    const handleSubmit = useCallback(
      async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (busy) return;

        const values: LoginFormValues = { email, password, remember };
        const nextErrors = validateLogin(values);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
          setShakeKeys((prev) => ({
            email: nextErrors.email ? prev.email + 1 : prev.email,
            password: nextErrors.password ? prev.password + 1 : prev.password,
          }));
          return;
        }

        setSubmitting(true);
        setSubmitError("");
        try {
          await onSubmit?.({
            email: email.trim(),
            password,
            remember,
          });
        } catch {
          setSubmitError(submitErrorMessage);
        } finally {
          setSubmitting(false);
        }
      },
      [busy, email, onSubmit, password, remember, submitErrorMessage],
    );

    const handleReset = useCallback(
      (event: FormEvent<HTMLFormElement>) => {
        onReset?.(event);
        if (event.defaultPrevented) return;
        setEmail("");
        setPassword("");
        setRemember(false);
        setShowPassword(false);
        setErrors({});
        setSubmitError("");
      },
      [onReset],
    );

    return (
      <form
        ref={ref}
        data-slot="login-form"
        aria-busy={busy}
        noValidate
        onSubmit={handleSubmit}
        onReset={handleReset}
        className={cn(
          "w-full max-w-md rounded-[28px] bg-white p-4 font-sans shadow-[0_22px_50px_-16px_rgba(15,23,42,0.09),0_4px_14px_-3px_rgba(15,23,42,0.045),0_1px_2px_rgba(15,23,42,0.03)] md:rounded-[26px] md:p-8",
          className,
        )}
        {...props}
      >
        <div className="mb-7">
          <h2 className="text-[22px] leading-tight font-semibold tracking-[-0.025em] text-neutral-950">
            {title}
          </h2>
          <p className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-neutral-500">
            {subtitle}
          </p>
        </div>

        <div className="space-y-4">
          {/* Email */}
          <div>
            <label
              htmlFor={`${formId}-email`}
              className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-neutral-800"
            >
              Email
            </label>
            <motion.div
              animate={
                !reducedMotion && errors.email && shakeKeys.email > 0
                  ? { x: [0, -4, 3.5, -2, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className={cn(
                "relative flex h-11 items-center overflow-hidden rounded-[12px] transition-[background-color,box-shadow] duration-200",
                errors.email
                  ? "bg-red-50/90 shadow-[0_6px_20px_-10px_rgba(239,68,68,0.18)]"
                  : focusedField === "email"
                    ? "bg-white shadow-[0_12px_30px_-12px_rgba(15,23,42,0.14),0_2px_8px_-2px_rgba(15,23,42,0.06)]"
                    : "bg-[#F4F3EF] hover:bg-[#EEECE6]",
                busy && "opacity-65",
              )}
            >
              {!reducedMotion && pasteKeys.email > 0 && (
                <motion.span
                  key={pasteKeys.email}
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
                  errors.email
                    ? "text-red-500"
                    : focusedField === "email"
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
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? `${formId}-email-error` : undefined
                }
                onFocus={() => setFocusedField("email")}
                onBlur={() =>
                  setFocusedField((prev) => (prev === "email" ? null : prev))
                }
                onPaste={() =>
                  setPasteKeys((prev) => ({ ...prev, email: prev.email + 1 }))
                }
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubmitError("");
                  if (errors.email)
                    setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                className={cn(
                  "h-full min-w-0 flex-1 bg-transparent px-2.5 text-base text-neutral-900 outline-none placeholder:text-neutral-400 disabled:cursor-not-allowed md:text-sm",
                  AUTOFILL_CLEAR,
                )}
                placeholder="you@company.com"
              />

              <AnimatePresence initial={false}>
                {emailValid && !errors.email ? (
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
              {errors.email ? (
                <motion.p
                  key="email-err"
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
                  <span>{errors.email}</span>
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Password */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor={`${formId}-password`}
                className="text-[13px] font-medium tracking-[-0.01em] text-neutral-800"
              >
                Password
              </label>
              <FormLink
                href={forgotPasswordHref}
                className="text-[12px] font-medium text-neutral-500 transition-colors duration-150 hover:text-neutral-950"
              >
                {forgotPasswordLabel}
              </FormLink>
            </div>

            <motion.div
              animate={
                !reducedMotion && errors.password && shakeKeys.password > 0
                  ? { x: [0, -4, 3.5, -2, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className={cn(
                "relative flex h-11 items-center overflow-hidden rounded-[12px] transition-[background-color,box-shadow] duration-200",
                errors.password
                  ? "bg-red-50/90 shadow-[0_6px_20px_-10px_rgba(239,68,68,0.18)]"
                  : focusedField === "password"
                    ? "bg-white shadow-[0_12px_30px_-12px_rgba(15,23,42,0.14),0_2px_8px_-2px_rgba(15,23,42,0.06)]"
                    : "bg-[#F4F3EF] hover:bg-[#EEECE6]",
                busy && "opacity-65",
              )}
            >
              {!reducedMotion && pasteKeys.password > 0 && (
                <motion.span
                  key={pasteKeys.password}
                  aria-hidden="true"
                  initial={{ x: "-120%", opacity: 0 }}
                  animate={{ x: "220%", opacity: [0, 0.7, 0] }}
                  transition={{ duration: 0.44, ease: EASE_OUT }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-20 -skew-x-20 bg-gradient-to-r from-transparent via-neutral-900/[0.06] to-transparent"
                />
              )}

              <LockDuotoneIcon
                className={cn(
                  "pointer-events-none ml-3.5 h-4 w-4 shrink-0 transition-colors duration-200",
                  errors.password
                    ? "text-red-500"
                    : focusedField === "password"
                      ? "text-neutral-900"
                      : "text-neutral-400",
                )}
              />

              <input
                id={`${formId}-password`}
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                disabled={busy}
                value={password}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? `${formId}-password-error` : undefined
                }
                onFocus={() => setFocusedField("password")}
                onBlur={() =>
                  setFocusedField((prev) => (prev === "password" ? null : prev))
                }
                onPaste={() =>
                  setPasteKeys((prev) => ({
                    ...prev,
                    password: prev.password + 1,
                  }))
                }
                onChange={(e) => {
                  setPassword(e.target.value);
                  setSubmitError("");
                  if (errors.password)
                    setErrors((prev) => ({ ...prev, password: undefined }));
                }}
                className={cn(
                  "h-full min-w-0 flex-1 bg-transparent px-2.5 text-base text-neutral-900 outline-none placeholder:text-neutral-400 disabled:cursor-not-allowed md:text-sm",
                  AUTOFILL_CLEAR,
                )}
                placeholder="Enter your password"
              />

              <button
                type="button"
                disabled={busy}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                className="mr-2 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors duration-150 hover:text-neutral-900 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                <EyeAnimatedDuotoneIcon
                  visible={showPassword}
                  reducedMotion={reducedMotion}
                  className="h-[18px] w-[18px]"
                />
              </button>
            </motion.div>

            <AnimatePresence initial={false}>
              {errors.password ? (
                <motion.p
                  key="pass-err"
                  id={`${formId}-password-error`}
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
                  <span>{errors.password}</span>
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Remember Me — Bouncy Gooey Liquid Toggle */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <input
              type="checkbox"
              name="remember"
              checked={remember}
              disabled={busy}
              tabIndex={-1}
              aria-hidden="true"
              onChange={() => undefined}
              className="sr-only"
            />

            <label
              id={`${formId}-remember-label`}
              htmlFor={`${formId}-remember`}
              className={cn(
                "text-[13px] text-neutral-600 transition-colors duration-150 select-none hover:text-neutral-900",
                busy ? "cursor-not-allowed opacity-60" : "cursor-pointer",
              )}
            >
              Remember me for 30 days
            </label>

            <button
              id={`${formId}-remember`}
              type="button"
              role="switch"
              disabled={busy}
              aria-checked={remember}
              aria-labelledby={`${formId}-remember-label`}
              onPointerDown={() => !busy && setRememberPressed(true)}
              onPointerUp={() => setRememberPressed(false)}
              onPointerLeave={() => setRememberPressed(false)}
              onPointerCancel={() => setRememberPressed(false)}
              onBlur={() => setRememberPressed(false)}
              onClick={() => !busy && setRemember((prev) => !prev)}
              className={cn(
                "relative inline-flex h-[22px] w-[40px] shrink-0 cursor-pointer items-center rounded-full transition-[background-color,box-shadow] duration-250 outline-none",
                "focus-visible:shadow-[0_0_0_3px_rgba(23,23,23,0.14)] disabled:cursor-not-allowed disabled:opacity-55",
                remember ? "bg-neutral-900" : "bg-[#E5E3DD] hover:bg-[#DBD8D0]",
              )}
            >
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute h-0 w-0 overflow-hidden"
              >
                <defs>
                  <filter
                    id={gooFilterId}
                    x="-25%"
                    y="-40%"
                    width="150%"
                    height="180%"
                    colorInterpolationFilters="sRGB"
                  >
                    <feGaussianBlur
                      in="SourceGraphic"
                      stdDeviation={GOOEY_THUMB.blur}
                      result="blur"
                    />
                    <feColorMatrix
                      in="blur"
                      mode="matrix"
                      values={GOOEY_THUMB.matrix}
                      result="goo"
                    />
                  </filter>
                </defs>
              </svg>

              <span
                aria-hidden="true"
                style={{ inset: -GOOEY_THUMB.filterPad }}
                className="pointer-events-none absolute z-10 [filter:drop-shadow(0_2px_4px_rgba(15,23,42,0.18))]"
              >
                <span
                  className="relative block h-full w-full"
                  style={{
                    padding: GOOEY_THUMB.filterPad,
                    filter: reducedMotion ? undefined : `url(#${gooFilterId})`,
                  }}
                >
                  <span className="relative block h-full w-full">
                    {!reducedMotion && (
                      <motion.span
                        initial={false}
                        animate={{ x: baseThumbX }}
                        transition={TRAIL_SPRING}
                        style={{ top: 5, left: 5, willChange: "transform" }}
                        className="absolute block size-[12px] rounded-full bg-white"
                      />
                    )}
                    <motion.span
                      initial={false}
                      animate={{ x: leadThumbX }}
                      transition={
                        reducedMotion ? { duration: 0.12 } : LEAD_SPRING
                      }
                      style={{ top: 3, left: 3, willChange: "transform" }}
                      className="absolute block size-[16px] rounded-full bg-white"
                    />
                  </span>
                </span>
              </span>

              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{ x: leadThumbX }}
                transition={reducedMotion ? { duration: 0.12 } : LEAD_SPRING}
                style={{ top: 3, left: 3, willChange: "transform" }}
                className="pointer-events-none absolute z-20 flex size-[16px] items-center justify-center"
              >
                <svg
                  viewBox="0 0 12 12"
                  fill="none"
                  className="h-2.5 w-2.5 text-neutral-900"
                >
                  <motion.path
                    d="M2.8 6.2L5 8.4L9.2 3.8"
                    stroke="currentColor"
                    strokeWidth="1.85"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={false}
                    animate={{
                      pathLength: remember ? 1 : 0,
                      opacity: remember ? 1 : 0,
                    }}
                    transition={{
                      pathLength: {
                        duration: reducedMotion ? 0 : remember ? 0.22 : 0.12,
                        delay: reducedMotion ? 0 : remember ? 0.08 : 0,
                        ease: EASE_OUT,
                      },
                      opacity: { duration: reducedMotion ? 0 : 0.12 },
                    }}
                  />
                </svg>
              </motion.span>
            </button>
          </div>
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
            text={busy ? "Signing in…" : submitLabel}
            reducedMotion={reducedMotion}
          />
          {!busy ? <ChevronRightIcon className="h-3.5 w-3.5" /> : null}
        </button>

        <p className="mt-5 text-center text-[13px] text-neutral-500">
          {signupPrompt}{" "}
          <FormLink
            href={signupHref}
            className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors duration-150 hover:decoration-neutral-900"
          >
            {signupLabel}
          </FormLink>
        </p>
      </form>
    );
  },
);

LoginForm.displayName = "LoginForm";
