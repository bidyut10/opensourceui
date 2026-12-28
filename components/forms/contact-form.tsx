"use client";

import {
  forwardRef,
  useCallback,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type FormEvent,
  type SVGProps,
} from "react";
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

function SubjectDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="2.75"
        y="3.5"
        width="12.5"
        height="11"
        rx="2.2"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M5.75 7.25H12.25M5.75 10.5H9.75"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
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

function SuccessCheckBadgeIcon({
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

type ContactFormValues = Readonly<{
  name: string;
  email: string;
  subject: string;
  message: string;
}>;

type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

export type ContactFormProps = Readonly<
  {
    title?: string;
    subtitle?: string;
    submitLabel?: string;
    successTitle?: string;
    successMessage?: string;
    submitErrorMessage?: string;
    maxMessageLength?: number;
    loading?: boolean;
    onSubmit?: (values: ContactFormValues) => void | Promise<void>;
  } & Omit<
    ComponentPropsWithoutRef<"form">,
    "onSubmit" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
  >
>;

function validateContact(
  values: ContactFormValues,
  maxLength: number,
): ContactFormErrors {
  const errors: ContactFormErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (name.length < 2) errors.name = "Please enter your name.";
  if (!email) errors.email = "Email is required.";
  else if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";
  if (subject.length < 3)
    errors.subject = "Subject must be at least 3 characters.";
  if (message.length < 10)
    errors.message = "Message must be at least 10 characters.";
  else if (message.length > maxLength)
    errors.message = `Message cannot exceed ${maxLength} characters.`;

  return errors;
}

export const ContactForm = forwardRef<HTMLDivElement, ContactFormProps>(
  function ContactForm(
    {
      className,
      title = "Get in touch",
      subtitle = "We usually reply within one business day.",
      submitLabel = "Send message",
      successTitle = "Message sent",
      successMessage = "Thanks for reaching out. We'll get back to you soon.",
      submitErrorMessage = "Your message wasn't sent. Please try again.",
      maxMessageLength = 1000,
      loading = false,
      onSubmit,
      onReset,
      ...props
    },
    ref,
  ) {
    const formId = useId();
    const honeypotRef = useRef<HTMLInputElement>(null);
    const reducedMotion = Boolean(useReducedMotion());

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [focusedField, setFocusedField] = useState<
      keyof ContactFormValues | null
    >(null);
    const [errors, setErrors] = useState<ContactFormErrors>({});
    const [shakeKeys, setShakeKeys] = useState<
      Record<keyof ContactFormValues, number>
    >({
      name: 0,
      email: 0,
      subject: 0,
      message: 0,
    });
    const [pasteKeys, setPasteKeys] = useState<
      Record<keyof ContactFormValues, number>
    >({
      name: 0,
      email: 0,
      subject: 0,
      message: 0,
    });
    const [submitError, setSubmitError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    const busy = loading || submitting;
    const messageLimit = Math.max(10, Math.floor(maxMessageLength));
    const messageProgress = Math.min(1, message.length / messageLimit);
    const nearLimit = messageProgress >= 0.85;
    const atLimit = message.length >= messageLimit;
    const emailValid = EMAIL_RE.test(email.trim());

    const clearError = useCallback((key: keyof ContactFormValues) => {
      setSubmitError("");
      setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
    }, []);

    const bumpPaste = useCallback((key: keyof ContactFormValues) => {
      setPasteKeys((prev) => ({ ...prev, [key]: prev[key] + 1 }));
    }, []);

    const handleSubmit = useCallback(
      async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (busy || success) return;

        if (honeypotRef.current?.value.trim()) {
          setSuccess(true);
          return;
        }

        const values: ContactFormValues = { name, email, subject, message };
        const nextErrors = validateContact(values, messageLimit);
        setErrors(nextErrors);

        const failedKeys = Object.keys(nextErrors) as Array<
          keyof ContactFormValues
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
            subject: subject.trim(),
            message: message.trim(),
          });
          setSuccess(true);
        } catch {
          setSubmitError(submitErrorMessage);
        } finally {
          setSubmitting(false);
        }
      },
      [
        busy,
        email,
        message,
        messageLimit,
        name,
        onSubmit,
        subject,
        submitErrorMessage,
        success,
      ],
    );

    const handleReset = useCallback(
      (event: FormEvent<HTMLFormElement>) => {
        onReset?.(event);
        if (event.defaultPrevented) return;
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
        setErrors({});
        setSubmitError("");
      },
      [onReset],
    );

    const fieldShell = (key: keyof ContactFormValues) =>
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
      <div
        ref={ref}
        data-slot="contact-form"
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
                reducedMotion
                  ? false
                  : { opacity: 0, y: 10, filter: "blur(4px)" }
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
              <SuccessCheckBadgeIcon
                reducedMotion={reducedMotion}
                className="mb-4 h-11 w-11 text-emerald-600"
              />
              <h2 className="text-[22px] leading-tight font-semibold tracking-[-0.025em] text-neutral-950">
                {successTitle}
              </h2>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-neutral-500">
                {successMessage}
              </p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              aria-busy={busy}
              noValidate
              onSubmit={handleSubmit}
              onReset={handleReset}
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
              <input
                ref={honeypotRef}
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="sr-only"
              />

              <div className="mb-7">
                <h2 className="text-[22px] leading-tight font-semibold tracking-[-0.025em] text-neutral-950">
                  {title}
                </h2>
                <p className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-neutral-500">
                  {subtitle}
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  {/* Name */}
                  <div>
                    <label
                      htmlFor={`${formId}-name`}
                      className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-neutral-800"
                    >
                      Name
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
                          "pointer-events-none ml-3 h-4 w-4 shrink-0 transition-colors duration-200",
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
                          setFocusedField((prev) =>
                            prev === "name" ? null : prev,
                          )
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
                        placeholder="Your name"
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
                          "pointer-events-none ml-3 h-4 w-4 shrink-0 transition-colors duration-200",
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
                          setFocusedField((prev) =>
                            prev === "email" ? null : prev,
                          )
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
                        placeholder="you@email.com"
                      />
                      <AnimatePresence initial={false}>
                        {emailValid && !errors.email ? (
                          <motion.span
                            key="email-ok"
                            initial={reducedMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.16 }}
                            className="mr-2.5 flex shrink-0 items-center text-emerald-600"
                          >
                            <ValidCheckDuotoneIcon
                              reducedMotion={reducedMotion}
                              className="h-3.5 w-3.5"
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
                </div>

                {/* Subject */}
                <div>
                  <label
                    htmlFor={`${formId}-subject`}
                    className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-neutral-800"
                  >
                    Subject
                  </label>
                  <motion.div
                    animate={
                      !reducedMotion && errors.subject && shakeKeys.subject > 0
                        ? { x: [0, -4, 3.5, -2, 0] }
                        : { x: 0 }
                    }
                    transition={{ duration: 0.28, ease: EASE_OUT }}
                    className={fieldShell("subject")}
                  >
                    {!reducedMotion && pasteKeys.subject > 0 && (
                      <motion.span
                        key={pasteKeys.subject}
                        aria-hidden="true"
                        initial={{ x: "-120%", opacity: 0 }}
                        animate={{ x: "220%", opacity: [0, 0.7, 0] }}
                        transition={{ duration: 0.44, ease: EASE_OUT }}
                        className="pointer-events-none absolute inset-y-0 left-0 w-20 -skew-x-20 bg-gradient-to-r from-transparent via-neutral-900/[0.06] to-transparent"
                      />
                    )}
                    <SubjectDuotoneIcon
                      className={cn(
                        "pointer-events-none ml-3.5 h-4 w-4 shrink-0 transition-colors duration-200",
                        errors.subject
                          ? "text-red-500"
                          : focusedField === "subject"
                            ? "text-neutral-900"
                            : "text-neutral-400",
                      )}
                    />
                    <input
                      id={`${formId}-subject`}
                      name="subject"
                      type="text"
                      disabled={busy}
                      value={subject}
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={
                        errors.subject ? `${formId}-subject-error` : undefined
                      }
                      onFocus={() => setFocusedField("subject")}
                      onBlur={() =>
                        setFocusedField((prev) =>
                          prev === "subject" ? null : prev,
                        )
                      }
                      onPaste={() => bumpPaste("subject")}
                      onChange={(e) => {
                        setSubject(e.target.value);
                        clearError("subject");
                      }}
                      className={cn(
                        "h-full min-w-0 flex-1 bg-transparent px-2.5 text-base text-neutral-900 outline-none placeholder:text-neutral-400 disabled:cursor-not-allowed md:text-sm",
                        AUTOFILL_CLEAR,
                      )}
                      placeholder="How can we help?"
                    />
                  </motion.div>
                  <AnimatePresence initial={false}>
                    {errors.subject ? (
                      <motion.p
                        key="subject-err"
                        id={`${formId}-subject-error`}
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
                        <span>{errors.subject}</span>
                      </motion.p>
                    ) : null}
                  </AnimatePresence>
                </div>

                {/* Message */}
                <div>
                  <div className="mb-1.5 flex items-baseline justify-between gap-2">
                    <label
                      htmlFor={`${formId}-message`}
                      className="text-[13px] font-medium tracking-[-0.01em] text-neutral-800"
                    >
                      Message
                    </label>
                    <span
                      className={cn(
                        "font-mono text-[11px] tabular-nums transition-colors duration-200",
                        atLimit || errors.message
                          ? "font-medium text-red-600"
                          : nearLimit
                            ? "font-medium text-amber-600"
                            : "text-neutral-400",
                      )}
                    >
                      {message.length}/{messageLimit}
                    </span>
                  </div>

                  <motion.div
                    animate={
                      !reducedMotion && errors.message && shakeKeys.message > 0
                        ? { x: [0, -4, 3.5, -2, 0] }
                        : { x: 0 }
                    }
                    transition={{ duration: 0.28, ease: EASE_OUT }}
                    className={cn(
                      "relative overflow-hidden rounded-[14px] transition-[background-color,box-shadow] duration-200",
                      errors.message
                        ? "bg-red-50/90 shadow-[0_6px_20px_-10px_rgba(239,68,68,0.18)]"
                        : focusedField === "message"
                          ? "bg-white shadow-[0_12px_30px_-12px_rgba(15,23,42,0.14),0_2px_8px_-2px_rgba(15,23,42,0.06)]"
                          : "bg-[#F4F3EF] hover:bg-[#EEECE6]",
                      busy && "opacity-65",
                    )}
                  >
                    {!reducedMotion && pasteKeys.message > 0 && (
                      <motion.span
                        key={pasteKeys.message}
                        aria-hidden="true"
                        initial={{ x: "-120%", opacity: 0 }}
                        animate={{ x: "220%", opacity: [0, 0.7, 0] }}
                        transition={{ duration: 0.44, ease: EASE_OUT }}
                        className="pointer-events-none absolute inset-y-0 left-0 w-24 -skew-x-20 bg-gradient-to-r from-transparent via-neutral-900/[0.06] to-transparent"
                      />
                    )}

                    <textarea
                      id={`${formId}-message`}
                      name="message"
                      rows={4}
                      disabled={busy}
                      value={message}
                      maxLength={messageLimit}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message
                          ? `${formId}-message-error`
                          : `${formId}-message-count`
                      }
                      onFocus={() => setFocusedField("message")}
                      onBlur={() =>
                        setFocusedField((prev) =>
                          prev === "message" ? null : prev,
                        )
                      }
                      onPaste={() => bumpPaste("message")}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        clearError("message");
                      }}
                      className={cn(
                        "block min-h-28 w-full resize-y bg-transparent px-3.5 py-3 text-base leading-relaxed text-neutral-900 outline-none placeholder:text-neutral-400 disabled:cursor-not-allowed md:text-sm",
                        AUTOFILL_CLEAR,
                      )}
                      placeholder="Tell us more about your project…"
                    />

                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px]"
                    >
                      <motion.span
                        initial={false}
                        animate={{ scaleX: messageProgress }}
                        transition={{
                          duration: reducedMotion ? 0 : 0.22,
                          ease: EASE_OUT,
                        }}
                        className={cn(
                          "block h-full w-full origin-left transition-colors duration-200",
                          atLimit || errors.message
                            ? "bg-red-500"
                            : nearLimit
                              ? "bg-amber-500"
                              : "bg-neutral-900/15",
                        )}
                      />
                    </span>
                  </motion.div>

                  <span id={`${formId}-message-count`} className="sr-only">
                    {message.length} of {messageLimit} characters used
                  </span>

                  <AnimatePresence initial={false}>
                    {errors.message ? (
                      <motion.p
                        key="message-err"
                        id={`${formId}-message-error`}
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
                        <span>{errors.message}</span>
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
  },
);

ContactForm.displayName = "ContactForm";
