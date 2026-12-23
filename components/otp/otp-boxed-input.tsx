"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

export type OtpInputMode = "numeric" | "alphanumeric";

type FeedbackState = "idle" | "error" | "success";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function sanitizeChar(char: string, mode: OtpInputMode): string | null {
  if (!char) return null;
  const next = char.slice(0, 1);
  if (mode === "numeric") return /^\d$/.test(next) ? next : null;
  return /^[a-zA-Z0-9]$/.test(next) ? next.toUpperCase() : null;
}

function sanitizeValue(
  raw: string,
  length: number,
  mode: OtpInputMode,
): string {
  const filtered =
    mode === "numeric"
      ? raw.replace(/\D/g, "")
      : raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return filtered.slice(0, length);
}

export type OtpBoxedInputProps = Readonly<
  {
    /** Number of OTP slots (default: 6). */
    length?: number;
    /** Controlled OTP string value. */
    value?: string;
    /** Initial OTP string for uncontrolled usage. */
    defaultValue?: string;
    /** Disables all input slots. */
    disabled?: boolean;
    /** Focuses the next empty slot on mount. */
    autoFocus?: boolean;
    /** Allowed character set (default: "numeric"). */
    inputMode?: OtpInputMode;
    /** Controlled error state. */
    error?: boolean;
    /** Controlled success state. */
    success?: boolean;
    /** Optional expected code for instant built-in validation. */
    expectedValue?: string;
    /** Sync or async validation callback fired when all slots are filled. */
    onValidate?: (value: string) => boolean | Promise<boolean>;
    /** Auto-clear all digits after an error (default: true). */
    autoClearOnError?: boolean;
    /** Auto-clear all digits after a success (default: true). */
    autoClearOnSuccess?: boolean;
    /** Delay in ms before clearing on error (default: 520). */
    errorClearDelayMs?: number;
    /** Delay in ms before clearing on success (default: 680). */
    successClearDelayMs?: number;
    /** Short hint shown briefly when an invalid character is entered. */
    invalidCharHint?: string;
    /** Fires whenever the OTP value changes. */
    onChange?: (value: string) => void;
    /** Fires when all slots are filled. */
    onComplete?: (value: string) => void;
    /** Fires when an invalid character is typed or pasted. */
    onInvalidChar?: (char: string, index: number) => void;
  } & Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue">
>;

export const OtpBoxedInput = forwardRef<HTMLDivElement, OtpBoxedInputProps>(
  function OtpBoxedInput(
    {
      className,
      length = 6,
      value,
      defaultValue = "",
      disabled = false,
      autoFocus = false,
      inputMode = "numeric",
      error = false,
      success = false,
      expectedValue,
      onValidate,
      autoClearOnError = true,
      autoClearOnSuccess = true,
      errorClearDelayMs = 520,
      successClearDelayMs = 680,
      invalidCharHint,
      onChange,
      onComplete,
      onInvalidChar,
      "aria-label": ariaLabel = "One-time passcode",
      ...props
    },
    forwardedRef,
  ) {
    const isControlled = value !== undefined;
    const reducedMotion = Boolean(useReducedMotion());

    const rawId = useId();
    const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

    const [internalValue, setInternalValue] = useState(() =>
      sanitizeValue(defaultValue, length, inputMode),
    );
    const current = isControlled
      ? sanitizeValue(value, length, inputMode)
      : internalValue;

    const digits = Array.from({ length }, (_, index) => current[index] ?? "");
    const maxReachableIndex = Math.min(current.length, length - 1);

    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [feedback, setFeedback] = useState<FeedbackState>("idle");
    const [shakeKey, setShakeKey] = useState(0);
    const [successKey, setSuccessKey] = useState(0);
    const [clearReverse, setClearReverse] = useState(false);
    const [hintMessage, setHintMessage] = useState<string | null>(null);
    const [invalidSlotIndex, setInvalidSlotIndex] = useState<number | null>(
      null,
    );

    const [slotVersions, setSlotVersions] = useState<number[]>(() =>
      Array.from({ length }, () => 0),
    );
    const [slotDelays, setSlotDelays] = useState<number[]>(() =>
      Array.from({ length }, () => 0),
    );

    const groupRef = useRef<HTMLDivElement | null>(null);
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
    const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const invalidSlotTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
      null,
    );
    const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const validationSeqRef = useRef(0);
    const prevErrorPropRef = useRef(error);
    const prevSuccessPropRef = useRef(success);
    const currentRef = useRef(current);

    useEffect(() => {
      currentRef.current = current;
    }, [current]);

    const setGroupRef = useCallback(
      (node: HTMLDivElement | null) => {
        groupRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef],
    );

    useEffect(() => {
      setSlotVersions((prev) =>
        prev.length === length ? prev : Array.from({ length }, () => 0),
      );
      setSlotDelays((prev) =>
        prev.length === length ? prev : Array.from({ length }, () => 0),
      );
    }, [length]);

    const clearPendingTimers = useCallback(() => {
      if (clearTimerRef.current !== null) {
        clearTimeout(clearTimerRef.current);
        clearTimerRef.current = null;
      }
      if (feedbackTimerRef.current !== null) {
        clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = null;
      }
    }, []);

    useEffect(() => {
      return () => {
        clearPendingTimers();
        if (invalidSlotTimerRef.current !== null) {
          clearTimeout(invalidSlotTimerRef.current);
        }
        if (hintTimerRef.current !== null) {
          clearTimeout(hintTimerRef.current);
        }
      };
    }, [clearPendingTimers]);

    const getMaxReachable = useCallback(
      () => Math.min(currentRef.current.length, length - 1),
      [length],
    );

    const focusAt = useCallback(
      (index: number) => {
        const clamped = Math.max(0, Math.min(length - 1, index));
        const node = inputRefs.current[clamped];
        if (!node) return;
        node.focus();
        setActiveIndex(clamped);
      },
      [length],
    );

    useEffect(() => {
      if (!autoFocus || disabled) return;
      const frame = requestAnimationFrame(() => focusAt(getMaxReachable()));
      return () => cancelAnimationFrame(frame);
    }, [autoFocus, disabled, focusAt, getMaxReachable]);

    const showShortHint = useCallback(() => {
      const message =
        invalidCharHint ??
        (inputMode === "numeric" ? "Numbers only" : "Letters & numbers only");
      setHintMessage(message);

      if (hintTimerRef.current !== null) {
        clearTimeout(hintTimerRef.current);
      }
      hintTimerRef.current = setTimeout(() => {
        setHintMessage(null);
        hintTimerRef.current = null;
      }, 2200);
    }, [inputMode, invalidCharHint]);

    const triggerSlotReject = useCallback(
      (index: number) => {
        setInvalidSlotIndex(index);
        showShortHint();

        if (invalidSlotTimerRef.current !== null) {
          clearTimeout(invalidSlotTimerRef.current);
        }
        invalidSlotTimerRef.current = setTimeout(() => {
          setInvalidSlotIndex(null);
          invalidSlotTimerRef.current = null;
        }, 320);
      },
      [showShortHint],
    );

    const scheduleResetClear = useCallback(
      (delayMs: number, reverseWave: boolean) => {
        if (currentRef.current.length === 0) return;

        clearTimerRef.current = setTimeout(() => {
          const hadFocusInside = Boolean(
            groupRef.current?.contains(document.activeElement),
          );

          setClearReverse(reverseWave);
          currentRef.current = "";
          if (!isControlled) setInternalValue("");
          onChange?.("");

          if (hadFocusInside) {
            focusAt(0);
          }

          feedbackTimerRef.current = setTimeout(() => {
            setFeedback("idle");
            setClearReverse(false);
            feedbackTimerRef.current = null;
          }, 260);
          clearTimerRef.current = null;
        }, delayMs);
      },
      [focusAt, isControlled, onChange],
    );

    const triggerErrorFeedback = useCallback(
      (shouldAutoClear: boolean) => {
        clearPendingTimers();
        setFeedback("error");
        setShakeKey((prev) => prev + 1);

        if (shouldAutoClear) {
          scheduleResetClear(errorClearDelayMs, true);
        }
      },
      [clearPendingTimers, errorClearDelayMs, scheduleResetClear],
    );

    const triggerSuccessFeedback = useCallback(
      (shouldAutoClear: boolean) => {
        clearPendingTimers();
        setFeedback("success");
        setSuccessKey((prev) => prev + 1);

        if (shouldAutoClear) {
          scheduleResetClear(successClearDelayMs, false);
        }
      },
      [clearPendingTimers, scheduleResetClear, successClearDelayMs],
    );

    useEffect(() => {
      if (error && !prevErrorPropRef.current) {
        triggerErrorFeedback(autoClearOnError);
      } else if (!error && prevErrorPropRef.current) {
        clearPendingTimers();
        setFeedback("idle");
      }
      prevErrorPropRef.current = error;
    }, [autoClearOnError, clearPendingTimers, error, triggerErrorFeedback]);

    useEffect(() => {
      if (success && !prevSuccessPropRef.current) {
        triggerSuccessFeedback(autoClearOnSuccess);
      } else if (!success && prevSuccessPropRef.current) {
        clearPendingTimers();
        setFeedback("idle");
      }
      prevSuccessPropRef.current = success;
    }, [
      autoClearOnSuccess,
      clearPendingTimers,
      success,
      triggerSuccessFeedback,
    ]);

    const stampSlots = useCallback(
      (indices: number[], staggerStep = 0) => {
        if (indices.length === 0) return;

        setSlotVersions((prev) => {
          const next = [...prev];
          indices.forEach((idx) => {
            next[idx] = (next[idx] ?? 0) + 1;
          });
          return next;
        });

        setSlotDelays(() => {
          const next = Array.from({ length }, () => 0);
          indices.forEach((idx, order) => {
            next[idx] = order * staggerStep;
          });
          return next;
        });
      },
      [length],
    );

    const commit = useCallback(
      (nextRaw: string, stampedIndices: number[] = [], staggerStep = 0) => {
        clearPendingTimers();
        setClearReverse(false);
        setFeedback("idle");
        setHintMessage(null);

        const sanitized = sanitizeValue(nextRaw, length, inputMode);

        // Sync ref immediately so focusAt() and rapid keystrokes never see stale length
        currentRef.current = sanitized;

        if (!isControlled) setInternalValue(sanitized);
        onChange?.(sanitized);

        if (stampedIndices.length > 0) {
          stampSlots(stampedIndices, staggerStep);
        }

        if (sanitized.length === length) {
          onComplete?.(sanitized);

          const seq = ++validationSeqRef.current;

          if (expectedValue !== undefined) {
            const target = sanitizeValue(expectedValue, length, inputMode);
            if (sanitized === target) {
              triggerSuccessFeedback(autoClearOnSuccess);
            } else {
              triggerErrorFeedback(autoClearOnError);
            }
            return;
          }

          if (onValidate) {
            Promise.resolve(onValidate(sanitized))
              .then((isValid) => {
                if (validationSeqRef.current !== seq) return;
                if (isValid) {
                  triggerSuccessFeedback(autoClearOnSuccess);
                } else {
                  triggerErrorFeedback(autoClearOnError);
                }
              })
              .catch(() => {
                if (validationSeqRef.current !== seq) return;
                triggerErrorFeedback(autoClearOnError);
              });
          }
        } else {
          validationSeqRef.current += 1;
        }
      },
      [
        autoClearOnError,
        autoClearOnSuccess,
        clearPendingTimers,
        expectedValue,
        inputMode,
        isControlled,
        length,
        onChange,
        onComplete,
        onValidate,
        stampSlots,
        triggerErrorFeedback,
        triggerSuccessFeedback,
      ],
    );

    const handleChange = useCallback(
      (index: number, event: FormEvent<HTMLInputElement>) => {
        if (disabled) return;

        const latest = currentRef.current;
        const effectiveIndex = Math.min(index, latest.length);
        const prevChar = latest[effectiveIndex] ?? "";
        const raw = event.currentTarget.value;

        if (raw === "") {
          if (effectiveIndex < latest.length) {
            const nextValue =
              latest.slice(0, effectiveIndex) +
              latest.slice(effectiveIndex + 1);
            commit(nextValue);
            focusAt(Math.min(effectiveIndex, nextValue.length));
          }
          return;
        }

        // Single-character replacement on an already-filled slot (mobile soft keyboards)
        if (prevChar && raw.length === 2) {
          const candidate =
            raw[0] === prevChar ? raw[1] : raw[1] === prevChar ? raw[0] : null;

          if (candidate !== null) {
            const char = sanitizeChar(candidate, inputMode);
            if (!char) {
              event.currentTarget.value = prevChar;
              triggerSlotReject(effectiveIndex);
              onInvalidChar?.(candidate, effectiveIndex);
              return;
            }

            const nextChars = latest.split("");
            nextChars[effectiveIndex] = char;
            commit(nextChars.join("").slice(0, length), [effectiveIndex], 0);
            focusAt(Math.min(effectiveIndex + 1, length - 1));
            return;
          }
        }

        // SMS autofill or multi-character input
        if (raw.length > 1) {
          const sanitized = sanitizeValue(raw, length, inputMode);
          if (!sanitized) {
            event.currentTarget.value = prevChar;
            triggerSlotReject(effectiveIndex);
            onInvalidChar?.(raw, effectiveIndex);
            return;
          }

          if (sanitized.length >= length) {
            const indices = Array.from({ length }, (_, i) => i);
            commit(sanitized, indices, 0.036);
            focusAt(length - 1);
            return;
          }

          const prefix = latest.slice(0, effectiveIndex);
          const merged = (prefix + sanitized).slice(0, length);
          const updated = Array.from(
            { length: merged.length - prefix.length },
            (_, i) => prefix.length + i,
          );
          commit(merged, updated, 0.036);
          focusAt(Math.min(merged.length, length - 1));
          return;
        }

        const char = sanitizeChar(raw, inputMode);
        if (!char) {
          event.currentTarget.value = prevChar;
          triggerSlotReject(effectiveIndex);
          onInvalidChar?.(raw, effectiveIndex);
          return;
        }

        const nextChars = latest.split("");
        nextChars[effectiveIndex] = char;
        const nextValue = nextChars.join("").slice(0, length);

        commit(nextValue, [effectiveIndex], 0);
        focusAt(Math.min(effectiveIndex + 1, length - 1));
      },
      [
        commit,
        disabled,
        focusAt,
        inputMode,
        length,
        onInvalidChar,
        triggerSlotReject,
      ],
    );

    const handleKeyDown = useCallback(
      (index: number, event: KeyboardEvent<HTMLInputElement>) => {
        if (disabled) return;
        if (event.nativeEvent.isComposing) return;
        if (event.metaKey || event.ctrlKey || event.altKey) return;

        const { key } = event;
        const latest = currentRef.current;
        const reachable = Math.min(latest.length, length - 1);

        if (key === "ArrowLeft") {
          event.preventDefault();
          if (index > 0) focusAt(index - 1);
          return;
        }

        if (key === "ArrowRight") {
          event.preventDefault();
          if (index < reachable) focusAt(index + 1);
          return;
        }

        if (key === "Home") {
          event.preventDefault();
          focusAt(0);
          return;
        }

        if (key === "End") {
          event.preventDefault();
          focusAt(reachable);
          return;
        }

        if (key === "Backspace") {
          event.preventDefault();
          if (index < latest.length) {
            const nextValue = latest.slice(0, index) + latest.slice(index + 1);
            commit(nextValue);
            focusAt(Math.min(index, nextValue.length));
            return;
          }
          if (index > 0 && latest.length > 0) {
            const targetIdx = latest.length - 1;
            const nextValue = latest.slice(0, targetIdx);
            commit(nextValue);
            focusAt(targetIdx);
          }
          return;
        }

        if (key === "Delete") {
          event.preventDefault();
          if (index < latest.length) {
            const nextValue = latest.slice(0, index) + latest.slice(index + 1);
            commit(nextValue);
            focusAt(Math.min(index, nextValue.length));
          }
          return;
        }

        if (key.length === 1) {
          const effectiveIndex = Math.min(index, latest.length);
          const char = sanitizeChar(key, inputMode);

          if (!char) {
            event.preventDefault();
            triggerSlotReject(effectiveIndex);
            onInvalidChar?.(key, effectiveIndex);
            return;
          }

          event.preventDefault();
          const nextChars = latest.split("");
          nextChars[effectiveIndex] = char;
          const nextValue = nextChars.join("").slice(0, length);
          commit(nextValue, [effectiveIndex], 0);
          focusAt(Math.min(effectiveIndex + 1, length - 1));
        }
      },
      [
        commit,
        disabled,
        focusAt,
        inputMode,
        length,
        onInvalidChar,
        triggerSlotReject,
      ],
    );

    const handlePaste = useCallback(
      (index: number, event: ClipboardEvent<HTMLInputElement>) => {
        if (disabled) return;
        event.preventDefault();

        const latest = currentRef.current;
        const effectiveIndex = Math.min(index, latest.length);
        const rawPasted = event.clipboardData.getData("text");
        const fullSanitized = sanitizeValue(rawPasted, length, inputMode);

        if (!fullSanitized) {
          triggerSlotReject(effectiveIndex);
          onInvalidChar?.(rawPasted, effectiveIndex);
          return;
        }

        if (fullSanitized.length === length) {
          const indices = Array.from({ length }, (_, i) => i);
          commit(fullSanitized, indices, 0.036);
          focusAt(length - 1);
          return;
        }

        const prefix = latest.slice(0, effectiveIndex);
        const merged = (prefix + fullSanitized).slice(0, length);
        const updated = Array.from(
          { length: merged.length - prefix.length },
          (_, i) => prefix.length + i,
        );
        commit(merged, updated, 0.036);
        focusAt(Math.min(merged.length, length - 1));
      },
      [
        commit,
        disabled,
        focusAt,
        inputMode,
        length,
        onInvalidChar,
        triggerSlotReject,
      ],
    );

    const handleSlotMouseDown = useCallback(
      (index: number, event: MouseEvent<HTMLInputElement>) => {
        if (disabled) return;
        const reachable = getMaxReachable();
        if (index > reachable) {
          event.preventDefault();
          focusAt(reachable);
        }
      },
      [disabled, focusAt, getMaxReachable],
    );

    const handleSlotFocus = useCallback(
      (index: number) => {
        const reachable = getMaxReachable();
        if (index > reachable) {
          focusAt(reachable);
          return;
        }
        setActiveIndex(index);
      },
      [focusAt, getMaxReachable],
    );

    const handleGroupBlur = useCallback((event: FocusEvent<HTMLDivElement>) => {
      const nextFocus = event.relatedTarget as Node | null;
      if (!groupRef.current?.contains(nextFocus)) {
        setActiveIndex(null);
      }
    }, []);

    const isErrorVisual =
      feedback === "error" || (error && current.length === 0);
    const isSuccessVisual = feedback === "success" || success;
    const isComplete = digits.every(Boolean);

    return (
      <div
        ref={setGroupRef}
        role="group"
        aria-label={ariaLabel}
        data-slot="otp-boxed-input"
        data-error={isErrorVisual || undefined}
        data-success={isSuccessVisual || undefined}
        data-complete={isComplete || undefined}
        onBlur={handleGroupBlur}
        className={cn(
          "relative inline-flex items-center gap-2 select-none sm:gap-2.5",
          className,
        )}
        {...props}
      >
        {digits.map((digit, index) => {
          const isLocked = index > maxReachableIndex;
          const isActive = activeIndex === index && !disabled && !isLocked;
          const isFilled = Boolean(digit);
          const isSlotInvalid = invalidSlotIndex === index;
          const isRed = isErrorVisual || isSlotInvalid;
          const stampVersion = slotVersions[index] ?? 0;
          const entryDelay = reducedMotion ? 0 : (slotDelays[index] ?? 0);

          return (
            <motion.div
              key={`${safeId}-slot-${index}`}
              animate={
                reducedMotion
                  ? undefined
                  : isErrorVisual && shakeKey > 0
                    ? {
                        x: [0, -5, 4.5, -3, 1.5, 0],
                        transition: {
                          duration: 0.32,
                          delay: index * 0.016,
                          ease: EASE_OUT,
                        },
                      }
                    : isSlotInvalid
                      ? {
                          x: [0, -3.5, 3.5, -1.8, 0],
                          transition: { duration: 0.24, ease: EASE_OUT },
                        }
                      : isSuccessVisual && successKey > 0
                        ? {
                            y: [0, -3.5, 0],
                            transition: {
                              duration: 0.34,
                              delay: index * 0.04,
                              ease: EASE_OUT,
                            },
                          }
                        : { x: 0, y: 0 }
              }
              className="relative"
            >
              {/* Visual Tile — keyed on stampVersion for pure Motion letterpress press; sibling of <input> so focus never drops */}
              <motion.div
                key={`tile-${stampVersion}`}
                aria-hidden="true"
                initial={stampVersion > 0 ? { y: 0 } : false}
                animate={
                  !reducedMotion && stampVersion > 0 && isFilled
                    ? { y: [0, 2.5, 0] }
                    : { y: 0 }
                }
                transition={{
                  duration: 0.22,
                  delay: entryDelay,
                  ease: EASE_OUT,
                }}
                className={cn(
                  "pointer-events-none relative flex h-14 w-12 items-center justify-center overflow-hidden rounded-[13px] border transition-colors duration-200 sm:h-[58px] sm:w-[52px]",
                  disabled
                    ? "border-transparent bg-neutral-100/60 opacity-55"
                    : isRed
                      ? "border-red-500 bg-red-400"
                      : isSuccessVisual
                        ? "border-green-500 bg-green-400"
                        : isActive
                          ? "border-transparent bg-neutral-200/80"
                          : isFilled
                            ? "border-transparent bg-neutral-100"
                            : isLocked
                              ? "border-transparent bg-neutral-100/65"
                              : "border-transparent bg-neutral-100",
                )}
              >
                {/* Soft glint sweeping across as each digit stamps */}
                {!reducedMotion &&
                  stampVersion > 0 &&
                  isFilled &&
                  !isRed &&
                  !isSuccessVisual && (
                    <motion.span
                      key={`glint-${stampVersion}`}
                      initial={{ x: "-135%", opacity: 0 }}
                      animate={{ x: "145%", opacity: [0, 0.9, 0] }}
                      transition={{
                        duration: 0.4,
                        delay: entryDelay,
                        ease: EASE_OUT,
                      }}
                      className="pointer-events-none absolute inset-y-0 left-0 w-7 -skew-x-20 bg-gradient-to-r from-transparent via-white/80 to-transparent"
                    />
                  )}

                {/* Masked Letterpress Digit Aperture */}
                <span className="relative z-10 flex h-8 w-full items-center justify-center overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_82%,transparent_100%)]">
                  <AnimatePresence initial={stampVersion > 0}>
                    {isFilled && (
                      <motion.span
                        key={`digit-${digit}-${stampVersion}`}
                        initial={
                          reducedMotion
                            ? false
                            : {
                                y: -15,
                                opacity: 0,
                                filter: "blur(3.5px)",
                              }
                        }
                        animate={{
                          y: 0,
                          opacity: 1,
                          filter: "blur(0px)",
                          transition: {
                            duration: reducedMotion ? 0 : 0.22,
                            delay: entryDelay,
                            ease: EASE_OUT,
                          },
                        }}
                        exit={
                          reducedMotion
                            ? { opacity: 0 }
                            : {
                                y: 13,
                                opacity: 0,
                                filter: "blur(3px)",
                                transition: {
                                  duration: 0.15,
                                  delay: clearReverse
                                    ? (length - 1 - index) * 0.022
                                    : index * 0.022,
                                  ease: [0.4, 0, 1, 1],
                                },
                              }
                        }
                        className={cn(
                          "absolute font-mono text-[22px] leading-none font-medium tracking-[-0.02em] tabular-nums transition-colors duration-150",
                          isRed
                            ? "text-white"
                            : isSuccessVisual
                              ? "text-green-950"
                              : "text-neutral-900",
                        )}
                      >
                        {digit}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* Single Active Caret strictly inside the focused empty slot */}
                  {isActive && !isFilled && (
                    <motion.span
                      key={`caret-${index}`}
                      initial={reducedMotion ? false : { opacity: 0 }}
                      animate={{
                        opacity: reducedMotion ? 1 : [1, 0.2, 1],
                      }}
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : {
                              duration: 1,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }
                      }
                      className={cn(
                        "block h-5 w-[1.75px] rounded-full",
                        isRed ? "bg-white" : "bg-neutral-900",
                      )}
                    />
                  )}
                </span>
              </motion.div>

              {/* Permanently Mounted Native Input */}
              <input
                ref={(node) => {
                  inputRefs.current[index] = node;
                }}
                type="text"
                inputMode={inputMode === "numeric" ? "numeric" : "text"}
                autoComplete={index === 0 ? "one-time-code" : "off"}
                name={index === 0 ? "one-time-code" : undefined}
                pattern={inputMode === "numeric" ? "[0-9]*" : "[A-Za-z0-9]*"}
                maxLength={length}
                value={digit}
                disabled={disabled}
                tabIndex={disabled ? -1 : index === maxReachableIndex ? 0 : -1}
                aria-label={`Digit ${index + 1} of ${length}`}
                aria-invalid={isRed || undefined}
                onMouseDown={(event) => handleSlotMouseDown(index, event)}
                onFocus={() => handleSlotFocus(index)}
                onChange={(event) => handleChange(index, event)}
                onKeyDown={(event) => handleKeyDown(index, event)}
                onPaste={(event) => handlePaste(index, event)}
                className={cn(
                  "absolute inset-0 z-20 h-full w-full rounded-[13px] border-0 bg-transparent text-center font-mono text-[22px] text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-not-allowed",
                  isLocked ? "cursor-default" : "cursor-text",
                )}
              />
            </motion.div>
          );
        })}

        {/* Temporary Short Hint Below the Boxes on Invalid Character Input */}
        <AnimatePresence>
          {hintMessage && (
            <motion.span
              key={hintMessage}
              role="status"
              aria-live="polite"
              initial={reducedMotion ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="pointer-events-none absolute top-full left-1/2 mt-2 -translate-x-1/2 text-[11.5px] font-medium whitespace-nowrap text-red-500"
            >
              {hintMessage}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    );
  },
);

OtpBoxedInput.displayName = "OtpBoxedInput";
