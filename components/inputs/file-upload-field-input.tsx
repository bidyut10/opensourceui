"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  type SVGProps,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const EASE_REVEAL = [0.19, 1, 0.22, 1] as const;

/* -------------------------------------------------------------------------- */
/* Inline Dual-Tone SVG Icons (Zero Card Borders)                             */
/* -------------------------------------------------------------------------- */

function UploadGlyphDuotoneIcon({
  active,
  reducedMotion,
  className,
}: {
  active: boolean;
  reducedMotion: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 22 22"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Soft dual-tone tray base */}
      <rect
        x="3.5"
        y="13.75"
        width="15"
        height="4.25"
        rx="2"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M4.75 14.25V15.5C4.75 16.47 5.53 17.25 6.5 17.25H15.5C16.47 17.25 17.25 16.47 17.25 15.5V14.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Rising upload arrow */}
      <motion.g
        initial={false}
        animate={reducedMotion ? undefined : { y: active ? -2 : 0 }}
        transition={{ duration: 0.28, ease: EASE_OUT }}
      >
        <path
          d="M11 13.25V4.75"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M7.5 8.15L11 4.65L14.5 8.15"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.g>
    </svg>
  );
}

function PdfDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4.75 3.25C4.75 2.42 5.42 1.75 6.25 1.75H11.4L15.75 6.1V16.75C15.75 17.58 15.08 18.25 14.25 18.25H6.25C5.42 18.25 4.75 17.58 4.75 16.75V3.25Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M11.25 1.75L15.75 6.25H12.25C11.7 6.25 11.25 5.8 11.25 5.25V1.75Z"
        fill="currentColor"
        fillOpacity="0.28"
      />
      <path
        d="M7.75 10.75H12.5M7.75 13.75H10.75"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FileImageDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="2.5"
        y="3.5"
        width="15"
        height="13"
        rx="3"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <circle cx="7.25" cy="7.75" r="1.35" fill="currentColor" />
      <path
        d="M3.75 14.5L7.6 10.65C8.1 10.18 8.88 10.2 9.35 10.7L11.25 12.7L13.15 11C13.64 10.56 14.39 10.59 14.84 11.07L16.5 12.9"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle cx="8" cy="8" r="6" fill="currentColor" fillOpacity="0.1" />
      <path
        d="M5.85 5.85L10.15 10.15M10.15 5.85L5.85 10.15"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PlusDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle cx="8" cy="8" r="6" fill="currentColor" fillOpacity="0.1" />
      <path
        d="M8 5.25V10.75M5.25 8H10.75"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ValidCheckDuotoneIcon({
  reducedMotion,
  delay = 0.24,
  className,
}: {
  reducedMotion: boolean;
  delay?: number;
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
        transition={{
          duration: reducedMotion ? 0 : 0.3,
          delay: reducedMotion ? 0 : delay,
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
      <circle cx="8" cy="8" r="6.25" fill="currentColor" fillOpacity="0.16" />
      <path
        d="M8 5.1V8.35"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <circle cx="8" cy="10.75" r="0.85" fill="currentColor" />
    </svg>
  );
}

function MorphText({
  text,
  reducedMotion,
  className,
}: {
  text: string;
  reducedMotion: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-grid items-center justify-items-center overflow-hidden",
        className,
      )}
    >
      <AnimatePresence mode="sync" initial={false}>
        <motion.span
          key={text}
          initial={
            reducedMotion ? false : { opacity: 0, y: 4, filter: "blur(3px)" }
          }
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -4, filter: "blur(3px)" }
          }
          transition={{ duration: reducedMotion ? 0 : 0.2, ease: EASE_OUT }}
          className="col-start-1 row-start-1 whitespace-nowrap"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Types & Helpers                                                            */
/* -------------------------------------------------------------------------- */

export type FileUploadFieldInputProps = Readonly<{
  label?: string;
  hint?: string;
  error?: boolean;
  errorMessage?: string;
  browseLabel?: string;
  dropLabel?: string;
  replaceLabel?: string;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSizeBytes?: number;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  containerClassName?: string;
  onFilesChange?: (files: File[]) => void;
}>;

type FileEntry = Readonly<{
  id: string;
  file: File;
  previewUrl?: string;
}>;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  const mb = bytes / (1024 * 1024);
  return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
}

function isImageFile(file: File): boolean {
  return (
    file.type.startsWith("image/") ||
    /\.(png|jpe?g|gif|webp|svg|avif)$/i.test(file.name)
  );
}

function isPdfFile(file: File): boolean {
  return file.type === "application/pdf" || /\.pdf$/i.test(file.name);
}

function formatAcceptSummary(accept: string): string {
  const unique = new Set<string>();
  for (const raw of accept.split(",")) {
    const clean = raw.trim().replace(/^\./, "").toUpperCase();
    if (!clean) continue;
    unique.add(clean === "JPEG" ? "JPG" : clean);
  }
  return Array.from(unique).join(", ");
}

function fileMatchesAccept(file: File, accept: string): boolean {
  const tokens = accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;

  const fileName = file.name.toLowerCase();
  const fileType = file.type.toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith(".")) return fileName.endsWith(token);
    if (token.endsWith("/*")) return fileType.startsWith(token.slice(0, -1));
    return fileType === token;
  });
}

function createEntry(file: File): FileEntry {
  return {
    id: `${file.name}-${file.size}-${file.lastModified}`,
    file,
    previewUrl: isImageFile(file) ? URL.createObjectURL(file) : undefined,
  };
}

function revokeEntryPreview(entry: FileEntry) {
  if (entry.previewUrl) URL.revokeObjectURL(entry.previewUrl);
}

/* -------------------------------------------------------------------------- */
/* FileUploadFieldInput Component                                             */
/* -------------------------------------------------------------------------- */

export const FileUploadFieldInput = forwardRef<
  HTMLInputElement,
  FileUploadFieldInputProps
>(function FileUploadFieldInput(
  {
    label = "Upload file",
    hint,
    error = false,
    errorMessage = "Could not upload this file.",
    browseLabel = "Choose file",
    dropLabel = "Drop file or click to upload",
    replaceLabel = "Replace",
    accept = ".pdf,.png,.jpg,.jpeg",
    multiple = false,
    maxFiles = 3,
    maxSizeBytes = 5 * 1024 * 1024,
    disabled = false,
    required = false,
    name,
    containerClassName,
    onFilesChange,
  },
  ref,
) {
  const generatedId = useId();
  const inputId = `${generatedId}-file`;
  const hintId = `${generatedId}-hint`;
  const errorId = `${generatedId}-error`;
  const reducedMotion = Boolean(useReducedMotion());

  const localRef = useRef<HTMLInputElement | null>(null);
  const dropZoneRef = useRef<HTMLDivElement | null>(null);
  const entriesRef = useRef<FileEntry[]>([]);

  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [localError, setLocalError] = useState("");
  const [touchedInvalid, setTouchedInvalid] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [uploadKey, setUploadKey] = useState(0);

  const safeMaxFiles = Number.isFinite(maxFiles)
    ? Math.max(1, Math.floor(maxFiles))
    : 3;
  const safeMaxSizeBytes = Number.isFinite(maxSizeBytes)
    ? Math.max(0, maxSizeBytes)
    : 5 * 1024 * 1024;

  const mergeRef = useCallback(
    (node: HTMLInputElement | null) => {
      localRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  useEffect(() => {
    return () => {
      for (const entry of entriesRef.current) revokeEntryPreview(entry);
    };
  }, []);

  useEffect(() => {
    const form = localRef.current?.form;
    if (!form) return;

    const handleReset = () => {
      for (const entry of entriesRef.current) revokeEntryPreview(entry);
      entriesRef.current = [];
      setEntries([]);
      setLocalError("");
      setTouchedInvalid(false);
      setDragging(false);
      onFilesChange?.([]);
    };

    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, [onFilesChange]);

  const triggerError = useCallback((msg: string) => {
    setLocalError(msg);
    setShakeKey((prev) => prev + 1);
  }, []);

  const validateAndAdd = useCallback(
    (incoming: File[]) => {
      setLocalError("");
      setTouchedInvalid(false);
      const validFiles: File[] = [];
      let rejectedMessage = "";

      for (const file of incoming) {
        if (!fileMatchesAccept(file, accept)) {
          rejectedMessage = `"${file.name}" is not a supported file type.`;
          continue;
        }
        if (file.size > safeMaxSizeBytes) {
          rejectedMessage = `"${file.name}" exceeds the ${formatFileSize(safeMaxSizeBytes)} limit.`;
          continue;
        }
        validFiles.push(file);
      }

      if (validFiles.length === 0) {
        if (rejectedMessage) triggerError(rejectedMessage);
        return;
      }

      const previous = entriesRef.current;
      const existingIds = new Set(previous.map((entry) => entry.id));
      const uniqueFiles = multiple
        ? validFiles.filter(
            (file) =>
              !existingIds.has(
                `${file.name}-${file.size}-${file.lastModified}`,
              ),
          )
        : validFiles;

      const availableSlots = multiple
        ? Math.max(0, safeMaxFiles - previous.length)
        : 1;
      const filesToAdd = uniqueFiles.slice(0, availableSlots);

      if (multiple && uniqueFiles.length > availableSlots) {
        triggerError(
          `Maximum ${safeMaxFiles} ${safeMaxFiles === 1 ? "file" : "files"} allowed.`,
        );
      } else if (rejectedMessage) {
        triggerError(rejectedMessage);
      }

      if (filesToAdd.length === 0) return;

      const nextEntries = filesToAdd.map(createEntry);
      if (!multiple) {
        for (const entry of previous) revokeEntryPreview(entry);
      }

      const next = multiple ? [...previous, ...nextEntries] : nextEntries;
      entriesRef.current = next;
      setEntries(next);
      setUploadKey((prev) => prev + 1);
      onFilesChange?.(next.map((entry) => entry.file));
    },
    [
      accept,
      multiple,
      onFilesChange,
      safeMaxFiles,
      safeMaxSizeBytes,
      triggerError,
    ],
  );

  useEffect(() => {
    if (localRef.current && typeof DataTransfer !== "undefined") {
      const transfer = new DataTransfer();
      for (const entry of entries) transfer.items.add(entry.file);
      localRef.current.files = transfer.files;
    }
  }, [entries]);

  const openPicker = useCallback(() => {
    if (!disabled) localRef.current?.click();
  }, [disabled]);

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const list = event.target.files;
      if (!list?.length) return;
      validateAndAdd(Array.from(list));
      event.target.value = "";
    },
    [validateAndAdd],
  );

  const handleDragEnter = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      if (!disabled) setDragging(true);
    },
    [disabled],
  );

  const handleDragOver = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      if (!disabled && !dragging) setDragging(true);
    },
    [disabled, dragging],
  );

  const handleDragLeave = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      setDragging(false);
    }
  }, []);

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setDragging(false);
      if (disabled) return;
      const list = event.dataTransfer.files;
      if (!list.length) return;
      validateAndAdd(Array.from(list));
    },
    [disabled, validateAndAdd],
  );

  const removeFile = useCallback(
    (id: string) => {
      const previous = entriesRef.current;
      const target = previous.find((entry) => entry.id === id);
      if (target) revokeEntryPreview(target);
      const next = previous.filter((entry) => entry.id !== id);
      entriesRef.current = next;
      setEntries(next);
      onFilesChange?.(next.map((entry) => entry.file));
      setLocalError("");
    },
    [onFilesChange],
  );

  const handleInvalid = useCallback((event: FormEvent<HTMLInputElement>) => {
    event.preventDefault();
    setTouchedInvalid(true);
    setShakeKey((prev) => prev + 1);
    dropZoneRef.current?.focus();
  }, []);

  const hasFiles = entries.length > 0;
  const showError =
    error || Boolean(localError) || (touchedInvalid && !hasFiles);
  const message =
    localError ||
    (touchedInvalid && !hasFiles ? "Please select a file." : errorMessage);

  const acceptSummary = useMemo(() => formatAcceptSummary(accept), [accept]);
  const maxSizeLabel = useMemo(
    () => formatFileSize(safeMaxSizeBytes),
    [safeMaxSizeBytes],
  );

  const primaryEntry = entries[0];
  const showSingleImage =
    !multiple && Boolean(primaryEntry && primaryEntry.previewUrl);
  const isPadActive = (dragging || hovered) && !disabled;

  return (
    <div
      data-slot="file-upload-field-input"
      data-error={showError || undefined}
      data-filled={hasFiles || undefined}
      data-dragging={dragging || undefined}
      className={cn(
        "w-full max-w-sm font-sans select-none",
        containerClassName,
      )}
    >
      {label ? (
        <label
          htmlFor={inputId}
          className="mb-1.5 block w-fit cursor-pointer text-[13px] font-medium tracking-[-0.01em] text-neutral-800"
        >
          {label}
          {required ? (
            <span className="ml-0.5 text-red-500" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      <input
        ref={mergeRef}
        id={inputId}
        type="file"
        name={name}
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        required={required && !hasFiles}
        aria-invalid={showError || undefined}
        aria-describedby={showError ? errorId : hint ? hintId : undefined}
        onChange={handleInputChange}
        onInvalid={handleInvalid}
        className="sr-only"
      />

      <motion.div
        animate={
          !reducedMotion && showError && shakeKey > 0
            ? { x: [0, -4, 3.5, -2, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.28, ease: EASE_OUT }}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative overflow-hidden rounded-[20px] transition-[background-color,box-shadow] duration-250",
          showError
            ? "bg-red-50/90 shadow-[0_6px_20px_-10px_rgba(239,68,68,0.18)]"
            : dragging
              ? "bg-white shadow-[0_18px_40px_-14px_rgba(15,23,42,0.14),0_4px_12px_-3px_rgba(15,23,42,0.05)]"
              : showSingleImage
                ? "bg-white shadow-[0_18px_42px_-16px_rgba(15,23,42,0.12),0_4px_12px_-3px_rgba(15,23,42,0.05)]"
                : hovered && !hasFiles && !disabled
                  ? "bg-white shadow-[0_14px_34px_-14px_rgba(15,23,42,0.10),0_2px_8px_-2px_rgba(15,23,42,0.04)]"
                  : "bg-[#F4F3EF]",
          disabled && "opacity-60",
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {!hasFiles ? (
            <motion.div
              key="empty"
              ref={dropZoneRef}
              role="button"
              tabIndex={disabled ? -1 : 0}
              aria-label={browseLabel}
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 6, filter: "blur(3px)" }
              }
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -4, filter: "blur(3px)" }
              }
              transition={{
                duration: reducedMotion ? 0.1 : 0.24,
                ease: EASE_OUT,
              }}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              onClick={openPicker}
              onKeyDown={(event) => {
                if (disabled) return;
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openPicker();
                }
              }}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center px-6 py-8 text-center outline-none",
                "focus-visible:bg-white",
                disabled && "cursor-not-allowed",
              )}
            >
              {/* Borderless Sculpted Paper-Stack Plinth */}
              <div
                aria-hidden="true"
                className="relative mb-3.5 flex size-12 items-center justify-center"
              >
                {/* Back tonal leaf */}
                <motion.span
                  initial={false}
                  animate={
                    reducedMotion
                      ? undefined
                      : dragging
                        ? { y: -8, opacity: 0.9 }
                        : hovered
                          ? { y: -5.5, opacity: 0.8 }
                          : { y: -3.5, opacity: 0.65 }
                  }
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  className={cn(
                    "absolute inset-x-2 top-0.5 h-9 rounded-[11px] transition-colors duration-200",
                    showError ? "bg-red-200/70" : "bg-[#E2DFD7]",
                  )}
                />

                {/* Middle tonal leaf */}
                <motion.span
                  initial={false}
                  animate={
                    reducedMotion
                      ? undefined
                      : dragging
                        ? { y: -4, opacity: 1 }
                        : hovered
                          ? { y: -2.5, opacity: 0.92 }
                          : { y: -1.5, opacity: 0.85 }
                  }
                  transition={{ duration: 0.28, ease: EASE_OUT }}
                  className={cn(
                    "absolute inset-x-1 top-0.5 h-10 rounded-[12px] transition-colors duration-200",
                    showError ? "bg-red-100" : "bg-[#ECEAE3]",
                  )}
                />

                {/* Front floating white plinth — zero border */}
                <span
                  className={cn(
                    "relative z-10 flex size-11 items-center justify-center rounded-[13px] bg-white transition-[shadow,color] duration-250",
                    showError
                      ? "text-red-500 shadow-[0_8px_18px_-6px_rgba(239,68,68,0.22)]"
                      : isPadActive
                        ? "text-neutral-950 shadow-[0_12px_24px_-8px_rgba(15,23,42,0.16),0_2px_6px_-1px_rgba(15,23,42,0.06)]"
                        : "text-neutral-700 shadow-[0_6px_16px_-6px_rgba(15,23,42,0.12),0_1px_3px_rgba(15,23,42,0.05)]",
                  )}
                >
                  <UploadGlyphDuotoneIcon
                    active={isPadActive}
                    reducedMotion={reducedMotion}
                    className="h-[21px] w-[21px]"
                  />
                </span>
              </div>

              <MorphText
                text={dragging ? "Release to upload" : dropLabel}
                reducedMotion={reducedMotion}
                className={cn(
                  "text-[13.5px] font-medium tracking-[-0.015em] transition-colors duration-200",
                  showError ? "text-red-700" : "text-neutral-900",
                )}
              />

              <p className="mt-1 text-[11.5px] text-neutral-400">
                {acceptSummary ? `${acceptSummary} · ` : ""}
                {maxSizeLabel}
                {multiple ? ` · up to ${safeMaxFiles}` : ""}
              </p>
            </motion.div>
          ) : showSingleImage && primaryEntry ? (
            <motion.div
              key={`preview-${primaryEntry.id}-${uploadKey}`}
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, filter: "blur(4px)" }
              }
              transition={{
                duration: reducedMotion ? 0.1 : 0.22,
                ease: EASE_OUT,
              }}
              className="p-2"
            >
              {/* Editorial Darkroom Curtain-Reveal Image Frame */}
              <div
                role="button"
                tabIndex={disabled ? -1 : 0}
                aria-label={`${replaceLabel}: ${primaryEntry.file.name}`}
                onClick={openPicker}
                onKeyDown={(event) => {
                  if (disabled) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openPicker();
                  }
                }}
                className={cn(
                  "relative aspect-[16/10] w-full overflow-hidden rounded-[13px] bg-[#F4F3EF] outline-none",
                  disabled ? "cursor-default" : "cursor-pointer",
                )}
              >
                {/* Curtain aperture sweeps smoothly bottom-to-top while photo develops into focus */}
                <motion.div
                  initial={
                    reducedMotion
                      ? false
                      : { clipPath: "inset(100% 0% 0% 0% round 13px)" }
                  }
                  animate={{ clipPath: "inset(0% 0% 0% 0% round 13px)" }}
                  exit={
                    reducedMotion
                      ? undefined
                      : { clipPath: "inset(0% 0% 100% 0% round 13px)" }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.64,
                    ease: EASE_REVEAL,
                  }}
                  className="size-full overflow-hidden rounded-[13px]"
                >
                  <motion.img
                    src={primaryEntry.previewUrl}
                    alt={primaryEntry.file.name}
                    initial={
                      reducedMotion
                        ? false
                        : {
                            y: 12,
                            opacity: 0.72,
                            filter: "blur(10px) saturate(0.7)",
                          }
                    }
                    animate={{
                      y: 0,
                      opacity: 1,
                      filter: "blur(0px) saturate(1)",
                    }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.72,
                      ease: EASE_REVEAL,
                    }}
                    className="size-full object-cover"
                  />
                </motion.div>

                {/* Luminous developing light veil riding the reveal edge */}
                {!reducedMotion && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ top: "100%", opacity: 0.9 }}
                    animate={{ top: "-28%", opacity: [0.9, 0.75, 0] }}
                    transition={{
                      duration: 0.64,
                      ease: EASE_REVEAL,
                    }}
                    className="pointer-events-none absolute inset-x-0 h-14 bg-gradient-to-b from-white/80 via-white/30 to-transparent"
                  />
                )}

                {/* Frosted drop-to-replace veil */}
                <AnimatePresence>
                  {dragging ? (
                    <motion.div
                      key="drag-overlay"
                      initial={reducedMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="absolute inset-0 z-10 flex items-center justify-center bg-white/75 backdrop-blur-sm"
                    >
                      <span className="text-[13px] font-medium text-neutral-900">
                        Release to replace
                      </span>
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                {/* Floating borderless remove control */}
                {!disabled ? (
                  <motion.button
                    type="button"
                    aria-label={`Remove ${primaryEntry.file.name}`}
                    initial={reducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.24,
                      delay: reducedMotion ? 0 : 0.26,
                    }}
                    onClick={(event) => {
                      event.stopPropagation();
                      removeFile(primaryEntry.id);
                    }}
                    className="absolute top-2 right-2 z-20 flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/90 text-neutral-600 shadow-[0_2px_10px_rgba(15,23,42,0.14)] backdrop-blur-md transition-[color,background-color,opacity] duration-150 hover:bg-white hover:text-neutral-950 focus-visible:outline-none active:opacity-80"
                  >
                    <CloseDuotoneIcon className="h-4 w-4" />
                  </motion.button>
                ) : null}
              </div>

              {/* Minimal metadata bar gliding in as preview resolves */}
              <motion.div
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, y: 6, filter: "blur(3px)" }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{
                  duration: reducedMotion ? 0 : 0.34,
                  delay: reducedMotion ? 0 : 0.18,
                  ease: EASE_OUT,
                }}
                className="flex items-center justify-between gap-3 px-1.5 pt-2.5 pb-1"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <ValidCheckDuotoneIcon
                    reducedMotion={reducedMotion}
                    delay={0.32}
                    className="h-4 w-4 shrink-0 text-emerald-600"
                  />
                  <span className="truncate text-[13px] font-medium tracking-[-0.01em] text-neutral-900">
                    {primaryEntry.file.name}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="font-mono text-[11px] text-neutral-400 tabular-nums">
                    {formatFileSize(primaryEntry.file.size)}
                  </span>
                  {!disabled ? (
                    <button
                      type="button"
                      onClick={openPicker}
                      className="cursor-pointer text-[12px] font-medium text-neutral-500 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-none"
                    >
                      {replaceLabel}
                    </button>
                  ) : null}
                </div>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 6, filter: "blur(3px)" }
              }
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -6, filter: "blur(3px)" }
              }
              transition={{
                duration: reducedMotion ? 0.1 : 0.24,
                ease: EASE_OUT,
              }}
              className="p-2"
            >
              <ul className="flex flex-col gap-1.5">
                <AnimatePresence initial={false}>
                  {entries.map((entry) => (
                    <motion.li
                      key={entry.id}
                      layout={!reducedMotion}
                      initial={
                        reducedMotion
                          ? false
                          : { opacity: 0, y: 8, filter: "blur(3px)" }
                      }
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: -10, filter: "blur(3px)" }
                      }
                      transition={{
                        duration: reducedMotion ? 0 : 0.24,
                        ease: EASE_OUT,
                      }}
                      className="flex items-center gap-3 rounded-[13px] bg-white p-2 shadow-[0_4px_14px_-6px_rgba(15,23,42,0.08),0_1px_2px_rgba(15,23,42,0.04)]"
                    >
                      {entry.previewUrl ? (
                        <motion.div
                          initial={
                            reducedMotion
                              ? false
                              : { clipPath: "inset(100% 0% 0% 0% round 9px)" }
                          }
                          animate={{ clipPath: "inset(0% 0% 0% 0% round 9px)" }}
                          transition={{
                            duration: reducedMotion ? 0 : 0.45,
                            ease: EASE_REVEAL,
                          }}
                          className="size-11 shrink-0 overflow-hidden rounded-[9px] bg-[#ECEAE4]"
                        >
                          <motion.img
                            src={entry.previewUrl}
                            alt=""
                            initial={
                              reducedMotion
                                ? false
                                : { filter: "blur(6px)", y: 5 }
                            }
                            animate={{ filter: "blur(0px)", y: 0 }}
                            transition={{
                              duration: reducedMotion ? 0 : 0.5,
                              ease: EASE_REVEAL,
                            }}
                            className="size-full object-cover"
                          />
                        </motion.div>
                      ) : (
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-[9px] bg-[#F4F3EF] text-neutral-700">
                          {isPdfFile(entry.file) ? (
                            <PdfDuotoneIcon className="h-5 w-5" />
                          ) : (
                            <FileImageDuotoneIcon className="h-5 w-5" />
                          )}
                        </span>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium tracking-[-0.01em] text-neutral-900">
                          {entry.file.name}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-neutral-400 tabular-nums">
                          {formatFileSize(entry.file.size)}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1 pr-0.5">
                        <ValidCheckDuotoneIcon
                          reducedMotion={reducedMotion}
                          delay={0.14}
                          className="h-4 w-4 text-emerald-600"
                        />

                        {!disabled ? (
                          <button
                            type="button"
                            aria-label={`Remove ${entry.file.name}`}
                            onClick={() => removeFile(entry.id)}
                            className="flex size-7 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none active:opacity-80"
                          >
                            <CloseDuotoneIcon className="h-4 w-4" />
                          </button>
                        ) : null}
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>

              {!disabled && multiple && entries.length < safeMaxFiles ? (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={openPicker}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      openPicker();
                    }
                  }}
                  className="mt-1.5 flex cursor-pointer items-center justify-between rounded-[11px] px-3 py-2 text-[12.5px] font-medium text-neutral-500 transition-colors duration-150 hover:bg-black/[0.035] hover:text-neutral-900 focus-visible:outline-none"
                >
                  <span className="flex items-center gap-2">
                    <PlusDuotoneIcon className="h-4 w-4" />
                    <span>{dragging ? "Release to add" : "Add another"}</span>
                  </span>
                  <span className="font-mono text-[11px] text-neutral-400 tabular-nums">
                    {entries.length}/{safeMaxFiles}
                  </span>
                </div>
              ) : !disabled && !multiple ? (
                <div className="mt-1.5 flex items-center justify-end px-1.5">
                  <button
                    type="button"
                    onClick={openPicker}
                    className="cursor-pointer py-1 text-[12px] font-medium text-neutral-500 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-none"
                  >
                    {replaceLabel}
                  </button>
                </div>
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence mode="wait" initial={false}>
        {showError ? (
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
            className="mt-1.5 flex items-center gap-1.5 text-[12px] text-red-600"
          >
            <AlertDuotoneIcon className="h-3.5 w-3.5 shrink-0" />
            <span>{message}</span>
          </motion.p>
        ) : hint ? (
          <motion.p
            key="hint"
            id={hintId}
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="mt-1.5 text-[12px] text-neutral-500"
          >
            {hint}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
});

FileUploadFieldInput.displayName = "FileUploadFieldInput";
