"use client";

import {
  forwardRef,
  useCallback,
  useId,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type FormEvent,
  type ReactNode,
  type SVGProps,
} from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const ACTIVE_SURFACE_SPRING = {
  type: "spring" as const,
  stiffness: 430,
  damping: 34,
  mass: 0.78,
};

function CardDuotoneIcon(props: SVGProps<SVGSVGElement>) {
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
      <path d="M2.5 7.25H15.5" stroke="currentColor" strokeWidth="1.45" />
      <path
        d="M5 11.25H8"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

function WalletDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="2.5"
        y="4.25"
        width="13"
        height="9.75"
        rx="2.2"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M11.25 8H15.5V10.75H11.25C10.56 10.75 10 10.19 10 9.5V9.25C10 8.56 10.56 8 11.25 8Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.25"
      />
    </svg>
  );
}

function BankDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M9 2.75L15.25 6.25H2.75L9 2.75Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M4.75 6.5V13M9 6.5V13M13.25 6.5V13M3 13.75H15"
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

export type RadioGroupFieldOption = Readonly<{
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
}>;

export type RadioGroupFieldInputProps = Readonly<
  {
    label?: string;
    hint?: string;
    error?: boolean;
    errorMessage?: string;
    options?: readonly RadioGroupFieldOption[];
    orientation?: "vertical" | "horizontal";
    containerClassName?: string;
    name?: string;
    required?: boolean;
    onValueChange?: (value: string) => void;
  } & Omit<ComponentPropsWithoutRef<"fieldset">, "onChange">
> & {
  value?: string;
  defaultValue?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

const DEFAULT_OPTIONS: readonly RadioGroupFieldOption[] = [
  {
    value: "card",
    label: "Credit card",
    description: "Visa, Mastercard, Amex",
    icon: <CardDuotoneIcon className="h-[17px] w-[17px]" />,
  },
  {
    value: "paypal",
    label: "PayPal",
    description: "Pay with your PayPal balance",
    icon: <WalletDuotoneIcon className="h-[17px] w-[17px]" />,
  },
  {
    value: "bank",
    label: "Bank transfer",
    description: "2–3 business days to clear",
    icon: <BankDuotoneIcon className="h-[17px] w-[17px]" />,
  },
];

export const RadioGroupFieldInput = forwardRef<
  HTMLFieldSetElement,
  RadioGroupFieldInputProps
>(function RadioGroupFieldInput(
  {
    className,
    containerClassName,
    id,
    label = "Payment method",
    hint,
    error = false,
    errorMessage = "Choose a payment method.",
    options = DEFAULT_OPTIONS,
    orientation = "vertical",
    disabled,
    required,
    name,
    value,
    defaultValue = "",
    onChange,
    onValueChange,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const safeId = groupId.replace(/[^a-zA-Z0-9_-]/g, "");
  const activeCardId = `radio-active-card-${safeId}`;
  const hintId = `${groupId}-hint`;
  const errorId = `${groupId}-error`;
  const groupName = name ?? groupId;
  const reducedMotion = Boolean(useReducedMotion());

  const isControlled = value !== undefined;
  const [internal, setInternal] = useState(String(defaultValue));
  const [touched, setTouched] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const current = isControlled ? String(value ?? "") : internal;
  const hasError = error || Boolean(required && touched && !current);

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value;
      if (!isControlled) setInternal(next);
      setTouched(false);
      onValueChange?.(next);
      onChange?.(event);
    },
    [isControlled, onChange, onValueChange],
  );

  const handleInvalid = useCallback((e: FormEvent<HTMLInputElement>) => {
    e.preventDefault();
    setTouched(true);
    setShakeKey((prev) => prev + 1);
  }, []);

  return (
    <fieldset
      ref={ref}
      id={groupId}
      disabled={disabled}
      aria-invalid={hasError || undefined}
      aria-describedby={hasError ? errorId : hint ? hintId : undefined}
      data-slot="radio-group-field-input"
      data-error={hasError || undefined}
      className={cn(
        "w-full max-w-sm border-0 p-0 font-sans select-none",
        containerClassName,
        className,
      )}
      {...props}
    >
      <legend className="mb-2 block text-[13px] font-medium tracking-[-0.01em] text-neutral-800">
        {label}
        {required ? (
          <span className="ml-0.5 text-red-500" aria-hidden="true">
            *
          </span>
        ) : null}
      </legend>

      <LayoutGroup id={`radio-group-${safeId}`}>
        <motion.div
          role="radiogroup"
          aria-required={required || undefined}
          animate={
            !reducedMotion && hasError && shakeKey > 0
              ? { x: [0, -4, 3.5, -2, 0] }
              : { x: 0 }
          }
          transition={{ duration: 0.28, ease: EASE_OUT }}
          className={cn(
            "flex gap-1.5 rounded-[16px] p-1.5 transition-colors duration-200",
            hasError ? "bg-red-50/90" : "bg-[#F4F3EF]",
            orientation === "vertical"
              ? "flex-col"
              : "flex-col md:flex-row md:flex-wrap",
          )}
        >
          {options.map((option) => {
            const inputId = `${groupId}-${option.value}`;
            const isSelected = current === option.value;

            return (
              <label
                key={option.value}
                htmlFor={inputId}
                className={cn(
                  "group relative flex cursor-pointer items-center gap-3 rounded-[11px] px-3.5 py-3 transition-colors duration-200",
                  orientation === "horizontal" && "md:min-w-44 md:flex-1",
                  !isSelected && "hover:bg-black/[0.025]",
                  option.disabled && "cursor-not-allowed opacity-45",
                )}
              >
                {isSelected ? (
                  <motion.span
                    layoutId={activeCardId}
                    aria-hidden="true"
                    transition={
                      reducedMotion ? { duration: 0.1 } : ACTIVE_SURFACE_SPRING
                    }
                    className="pointer-events-none absolute inset-0 rounded-[11px] bg-white shadow-[0_6px_18px_-6px_rgba(15,23,42,0.1),0_1px_3px_rgba(15,23,42,0.05)]"
                  />
                ) : null}

                <span className="relative z-10 flex size-[18px] shrink-0 items-center justify-center">
                  <input
                    id={inputId}
                    type="radio"
                    name={groupName}
                    value={option.value}
                    disabled={option.disabled || disabled}
                    required={required}
                    checked={isSelected}
                    onChange={handleChange}
                    onInvalid={handleInvalid}
                    className="peer absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                  />

                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-[18px] items-center justify-center rounded-full transition-colors duration-200",
                      "peer-focus-visible:shadow-[0_0_0_3px_rgba(23,23,23,0.14)]",
                      isSelected
                        ? hasError
                          ? "bg-red-500"
                          : "bg-neutral-900"
                        : hasError
                          ? "bg-red-100"
                          : "bg-[#E4E2DC]",
                    )}
                  >
                    <motion.span
                      initial={false}
                      animate={{ opacity: isSelected ? 1 : 0 }}
                      transition={{ duration: reducedMotion ? 0 : 0.16 }}
                      className="size-[6px] rounded-full bg-white"
                    />
                  </span>
                </span>

                <span className="relative z-10 min-w-0 flex-1">
                  <span
                    className={cn(
                      "block text-[13.5px] leading-snug tracking-[-0.01em] transition-colors duration-200",
                      isSelected
                        ? "font-medium text-neutral-950"
                        : "font-medium text-neutral-700 group-hover:text-neutral-900",
                    )}
                  >
                    {option.label}
                  </span>
                  {option.description ? (
                    <span className="mt-0.5 block text-[12px] leading-snug text-neutral-500">
                      {option.description}
                    </span>
                  ) : null}
                </span>

                {option.icon ? (
                  <span
                    className={cn(
                      "relative z-10 flex shrink-0 items-center justify-center transition-colors duration-200",
                      isSelected ? "text-neutral-900" : "text-neutral-400",
                    )}
                  >
                    {option.icon}
                  </span>
                ) : null}
              </label>
            );
          })}
        </motion.div>
      </LayoutGroup>

      <AnimatePresence mode="wait" initial={false}>
        {hasError ? (
          <motion.p
            key="error"
            id={errorId}
            role="alert"
            initial={
              reducedMotion ? false : { opacity: 0, y: -4, filter: "blur(2px)" }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -3, filter: "blur(2px)" }
            }
            transition={{ duration: reducedMotion ? 0 : 0.2, ease: EASE_OUT }}
            className="mt-2 flex items-center gap-1.5 text-[12px] text-red-600"
          >
            <AlertDuotoneIcon className="h-3.5 w-3.5 shrink-0" />
            <span>{errorMessage}</span>
          </motion.p>
        ) : hint ? (
          <motion.p
            key="hint"
            id={hintId}
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="mt-2 text-[12px] text-neutral-500"
          >
            {hint}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </fieldset>
  );
});

RadioGroupFieldInput.displayName = "RadioGroupFieldInput";
