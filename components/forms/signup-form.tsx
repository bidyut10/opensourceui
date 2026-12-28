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

function UserDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="9"
        cy="6"
        r="2.85"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M3.75 14.75C3.75 12.35 6.05 10.75 9 10.75C11.95 10.75 14.25 12.35 14.25 14.75"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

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

function ShieldCheckDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M9 2.5L14.5 4.75V8.75C14.5 12.1 12.15 14.8 9 15.75C5.85 14.8 3.5 12.1 3.5 8.75V4.75L9 2.5Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M6.75 9.15L8.25 10.65L11.4 7.4"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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

type SignupFormValues = Readonly<{
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}>;

type SignupFormErrors = Partial<Record<keyof SignupFormValues, string>>;

export type SignupFormProps = Readonly<
  {
    title?: string;
    subtitle?: string;
    submitLabel?: string;
    termsHref?: string;
    privacyHref?: string;
    loginPrompt?: string;
    loginHref?: string;
    loginLabel?: string;
    submitErrorMessage?: string;
    loading?: boolean;
    onSubmit?: (
      values: Omit<SignupFormValues, "confirmPassword">,
    ) => void | Promise<void>;
  } & Omit<ComponentPropsWithoutRef<"form">, "onSubmit">
>;

function validateSignup(values: SignupFormValues): SignupFormErrors {
  const errors: SignupFormErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();

  if (name.length < 2) errors.name = "Name must be at least 2 characters.";
  if (!email) errors.email = "Email is required.";
  else if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";
  if (!values.password) errors.password = "Password is required.";
  else if (values.password.length < 8)
    errors.password = "Use at least 8 characters.";
  else if (
    !/\d/.test(values.password) ||
    !/[^a-zA-Z0-9]/.test(values.password)
  ) {
    errors.password = "Include a number and a symbol.";
  }
  if (!values.confirmPassword)
    errors.confirmPassword = "Confirm your password.";
  else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }
  if (!values.acceptedTerms)
    errors.acceptedTerms = "You must accept the terms to continue.";

  return errors;
}

export const SignupForm = forwardRef<HTMLFormElement, SignupFormProps>(
  function SignupForm(
    {
      className,
      title = "Create your account",
      subtitle = "Start building with a free account today.",
      submitLabel = "Create account",
      termsHref = "#",
      privacyHref = "/privacy",
      loginPrompt = "Already have an account?",
      loginHref = "/components/login-form",
      loginLabel = "Sign in",
      submitErrorMessage = "We couldn't create your account. Please try again.",
      loading = false,
      onSubmit,
      onReset,
      ...props
    },
    ref,
  ) {
    const formId = useId();
    const reducedMotion = Boolean(useReducedMotion());

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [focusedField, setFocusedField] = useState<
      "name" | "email" | "password" | "confirmPassword" | null
    >(null);
    const [errors, setErrors] = useState<SignupFormErrors>({});
    const [shakeKeys, setShakeKeys] = useState<
      Record<keyof SignupFormValues, number>
    >({
      name: 0,
      email: 0,
      password: 0,
      confirmPassword: 0,
      acceptedTerms: 0,
    });
    const [pasteKeys, setPasteKeys] = useState({
      name: 0,
      email: 0,
      password: 0,
      confirmPassword: 0,
    });
    const [submitError, setSubmitError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const busy = loading || submitting;
    const emailValid = EMAIL_RE.test(email.trim());
    const passwordsMatch =
      confirmPassword.length > 0 && confirmPassword === password;

    const clearError = useCallback((key: keyof SignupFormValues) => {
      setSubmitError("");
      setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
    }, []);

    const bumpPaste = useCallback(
      (key: "name" | "email" | "password" | "confirmPassword") => {
        setPasteKeys((prev) => ({ ...prev, [key]: prev[key] + 1 }));
      },
      [],
    );

    const handleSubmit = useCallback(
      async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (busy) return;

        const values: SignupFormValues = {
          name,
          email,
          password,
          confirmPassword,
          acceptedTerms,
        };
        const nextErrors = validateSignup(values);
        setErrors(nextErrors);

        const failedKeys = Object.keys(nextErrors) as Array<
          keyof SignupFormValues
        >;
        if (failedKeys.length > 0) {
          setShakeKeys((prev) => {
            const next = { ...prev };
            for (const key of failedKeys) next[key] = prev[key] + 1;
            return next;
          });
          return;
        }

        setSubmitting(true);
        setSubmitError("");
        try {
          await onSubmit?.({
            name: name.trim(),
            email: email.trim(),
            password,
            acceptedTerms,
          });
        } catch {
          setSubmitError(submitErrorMessage);
        } finally {
          setSubmitting(false);
        }
      },
      [
        acceptedTerms,
        busy,
        confirmPassword,
        email,
        name,
        onSubmit,
        password,
        submitErrorMessage,
      ],
    );

    const handleReset = useCallback(
      (event: FormEvent<HTMLFormElement>) => {
        onReset?.(event);
        if (event.defaultPrevented) return;
        setName("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setAcceptedTerms(false);
        setShowPassword(false);
        setErrors({});
        setSubmitError("");
      },
      [onReset],
    );

    const fieldShell = (
      key: "name" | "email" | "password" | "confirmPassword",
    ) =>
      cn(
        "relative flex h-11 items-center overflow-hidden rounded-[12px] transition-[background-color,box-shadow] duration-200",
        errors[key]
          ? "bg-red-50/90 shadow-[0_6px_20px_-10px_rgba(239,68,68,0.18)]"
          : focusedField === key
            ? "bg-white shadow-[0_12px_30px_-12px_rgba(15,23,42,0.14),0_2px_8px_-2px_rgba(15,23,42,0.06)]"
            : "bg-[#F4F3EF] hover:bg-[#EEECE6]",
        busy && "opacity-65",
      );

    return (
      <form
        ref={ref}
        data-slot="signup-form"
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
          {/* Full name */}
          <div>
            <label
              htmlFor={`${formId}-name`}
              className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-neutral-800"
            >
              Full name
            </label>
            <motion.div
              animate={
                !reducedMotion && errors.name && shakeKeys.name > 0
                  ? { x: [0, -4, 3.5, -2, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className={fieldShell("name")}
            >
              {!reducedMotion && pasteKeys.name > 0 && (
                <motion.span
                  key={pasteKeys.name}
                  aria-hidden="true"
                  initial={{ x: "-120%", opacity: 0 }}
                  animate={{ x: "220%", opacity: [0, 0.7, 0] }}
                  transition={{ duration: 0.44, ease: EASE_OUT }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-20 -skew-x-20 bg-gradient-to-r from-transparent via-neutral-900/[0.06] to-transparent"
                />
              )}
              <UserDuotoneIcon
                className={cn(
                  "pointer-events-none ml-3.5 h-4 w-4 shrink-0 transition-colors duration-200",
                  errors.name
                    ? "text-red-500"
                    : focusedField === "name"
                      ? "text-neutral-900"
                      : "text-neutral-400",
                )}
              />
              <input
                id={`${formId}-name`}
                name="name"
                type="text"
                autoComplete="name"
                disabled={busy}
                value={name}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={
                  errors.name ? `${formId}-name-error` : undefined
                }
                onFocus={() => setFocusedField("name")}
                onBlur={() =>
                  setFocusedField((prev) => (prev === "name" ? null : prev))
                }
                onPaste={() => bumpPaste("name")}
                onChange={(e) => {
                  setName(e.target.value);
                  clearError("name");
                }}
                className={cn(
                  "h-full min-w-0 flex-1 bg-transparent px-2.5 text-base text-neutral-900 outline-none placeholder:text-neutral-400 disabled:cursor-not-allowed md:text-sm",
                  AUTOFILL_CLEAR,
                )}
                placeholder="Jane Cooper"
              />
            </motion.div>
            <AnimatePresence initial={false}>
              {errors.name ? (
                <motion.p
                  key="name-err"
                  id={`${formId}-name-error`}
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
                  <span>{errors.name}</span>
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>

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
              className={fieldShell("email")}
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
                onPaste={() => bumpPaste("email")}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError("email");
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
            <label
              htmlFor={`${formId}-password`}
              className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-neutral-800"
            >
              Password
            </label>

            <motion.div
              animate={
                !reducedMotion && errors.password && shakeKeys.password > 0
                  ? { x: [0, -4, 3.5, -2, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className={fieldShell("password")}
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
                autoComplete="new-password"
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
                onPaste={() => bumpPaste("password")}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearError("password");
                }}
                className={cn(
                  "h-full min-w-0 flex-1 bg-transparent px-2.5 text-base text-neutral-900 outline-none placeholder:text-neutral-400 disabled:cursor-not-allowed md:text-sm",
                  AUTOFILL_CLEAR,
                )}
                placeholder="Min. 8 characters"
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

          {/* Confirm password */}
          <div>
            <label
              htmlFor={`${formId}-confirm`}
              className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-neutral-800"
            >
              Confirm password
            </label>
            <motion.div
              animate={
                !reducedMotion &&
                errors.confirmPassword &&
                shakeKeys.confirmPassword > 0
                  ? { x: [0, -4, 3.5, -2, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className={fieldShell("confirmPassword")}
            >
              {!reducedMotion && pasteKeys.confirmPassword > 0 && (
                <motion.span
                  key={pasteKeys.confirmPassword}
                  aria-hidden="true"
                  initial={{ x: "-120%", opacity: 0 }}
                  animate={{ x: "220%", opacity: [0, 0.7, 0] }}
                  transition={{ duration: 0.44, ease: EASE_OUT }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-20 -skew-x-20 bg-gradient-to-r from-transparent via-neutral-900/[0.06] to-transparent"
                />
              )}
              <ShieldCheckDuotoneIcon
                className={cn(
                  "pointer-events-none ml-3.5 h-4 w-4 shrink-0 transition-colors duration-200",
                  errors.confirmPassword
                    ? "text-red-500"
                    : focusedField === "confirmPassword"
                      ? "text-neutral-900"
                      : "text-neutral-400",
                )}
              />
              <input
                id={`${formId}-confirm`}
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                disabled={busy}
                value={confirmPassword}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword ? `${formId}-confirm-error` : undefined
                }
                onFocus={() => setFocusedField("confirmPassword")}
                onBlur={() =>
                  setFocusedField((prev) =>
                    prev === "confirmPassword" ? null : prev,
                  )
                }
                onPaste={() => bumpPaste("confirmPassword")}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearError("confirmPassword");
                }}
                className={cn(
                  "h-full min-w-0 flex-1 bg-transparent px-2.5 text-base text-neutral-900 outline-none placeholder:text-neutral-400 disabled:cursor-not-allowed md:text-sm",
                  AUTOFILL_CLEAR,
                )}
                placeholder="Re-enter password"
              />
              <AnimatePresence initial={false}>
                {passwordsMatch && !errors.confirmPassword ? (
                  <motion.span
                    key="confirm-ok"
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
              {errors.confirmPassword ? (
                <motion.p
                  key="confirm-err"
                  id={`${formId}-confirm-error`}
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
                  <span>{errors.confirmPassword}</span>
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Terms — Clickable Animated Ink-Fill + SVG PathLength Checkbox */}
          <div className="pt-0.5">
            <motion.div
              animate={
                !reducedMotion &&
                errors.acceptedTerms &&
                shakeKeys.acceptedTerms > 0
                  ? { x: [0, -4, 3.5, -2, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className="flex items-start gap-3"
            >
              <span className="relative mt-[2px] flex size-[18px] shrink-0 items-center justify-center">
                <input
                  id={`${formId}-terms`}
                  type="checkbox"
                  name="acceptedTerms"
                  disabled={busy}
                  checked={acceptedTerms}
                  aria-invalid={Boolean(errors.acceptedTerms)}
                  aria-describedby={
                    errors.acceptedTerms ? `${formId}-terms-error` : undefined
                  }
                  onChange={(e) => {
                    setAcceptedTerms(e.target.checked);
                    clearError("acceptedTerms");
                  }}
                  className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                />

                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none relative flex size-[18px] items-center justify-center overflow-hidden rounded-[6px] transition-colors duration-200",
                    errors.acceptedTerms
                      ? "bg-red-100"
                      : "bg-[#EAE8E2] peer-hover:bg-[#E1DFD8]",
                    "peer-focus-visible:shadow-[0_0_0_3px_rgba(23,23,23,0.14)]",
                    "peer-disabled:opacity-55",
                  )}
                >
                  <motion.span
                    initial={false}
                    animate={{
                      clipPath: acceptedTerms
                        ? "inset(0% 0% 0% 0% round 6px)"
                        : "inset(100% 0% 0% 0% round 6px)",
                    }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.22,
                      ease: EASE_OUT,
                    }}
                    className={cn(
                      "absolute inset-0",
                      errors.acceptedTerms ? "bg-red-500" : "bg-neutral-900",
                    )}
                  />
                  <svg
                    viewBox="0 0 14 14"
                    fill="none"
                    className="relative z-10 h-3 w-3 text-white"
                  >
                    <motion.path
                      d="M3.1 7.3L5.7 9.9L10.9 4.3"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={false}
                      animate={{
                        pathLength: acceptedTerms ? 1 : 0,
                        opacity: acceptedTerms ? 1 : 0,
                      }}
                      transition={{
                        pathLength: {
                          duration: reducedMotion
                            ? 0
                            : acceptedTerms
                              ? 0.24
                              : 0.14,
                          delay: reducedMotion ? 0 : acceptedTerms ? 0.06 : 0,
                          ease: EASE_OUT,
                        },
                        opacity: { duration: reducedMotion ? 0 : 0.12 },
                      }}
                    />
                  </svg>
                </span>
              </span>

              <div className="text-[13px] leading-snug text-neutral-600 select-none">
                <label
                  htmlFor={`${formId}-terms`}
                  className={busy ? "cursor-not-allowed" : "cursor-pointer"}
                >
                  I agree to the{" "}
                </label>
                <FormLink
                  href={termsHref}
                  className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors duration-150 hover:decoration-neutral-900"
                >
                  Terms
                </FormLink>{" "}
                and{" "}
                <FormLink
                  href={privacyHref}
                  className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors duration-150 hover:decoration-neutral-900"
                >
                  Privacy Policy
                </FormLink>
              </div>
            </motion.div>

            <AnimatePresence initial={false}>
              {errors.acceptedTerms ? (
                <motion.p
                  key="terms-err"
                  id={`${formId}-terms-error`}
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
                  <span>{errors.acceptedTerms}</span>
                </motion.p>
              ) : null}
            </AnimatePresence>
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
            text={busy ? "Creating account…" : submitLabel}
            reducedMotion={reducedMotion}
          />
          {!busy ? <ChevronRightIcon className="h-3.5 w-3.5" /> : null}
        </button>

        <p className="mt-5 text-center text-[13px] text-neutral-500">
          {loginPrompt}{" "}
          <FormLink
            href={loginHref}
            className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors duration-150 hover:decoration-neutral-900"
          >
            {loginLabel}
          </FormLink>
        </p>
      </form>
    );
  },
);

SignupForm.displayName = "SignupForm";
