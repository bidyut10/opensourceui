"use client";

import { useCallback, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";

import { HighlightedCode } from "@/lib/showcase/highlight-code";
import { siteConfig } from "@/lib/site";

function DuotoneCopyGlyph({ size = 14 }: Readonly<{ size?: number }>) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect
        x="9"
        y="9"
        width="11"
        height="11"
        rx="2.5"
        fill="currentColor"
        fillOpacity={0.18}
        stroke="currentColor"
        strokeWidth={1.8}
      />
      <path
        d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </svg>
  );
}

function DuotoneCheckGlyph({ size = 14 }: Readonly<{ size?: number }>) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity={0.22} />
      <path
        d="M8.5 12.5l2.3 2.3 4.7-5.3"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AnimatedCopyIcon({
  copied,
  size = 14,
  checkClassName,
}: Readonly<{ copied: boolean; size?: number; checkClassName: string }>) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {copied ? (
        <motion.span
          key="check"
          initial={{ opacity: 0, scale: 0.65 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.65 }}
          transition={{ duration: 0.16 }}
          className={`inline-flex items-center justify-center ${checkClassName}`}
        >
          <DuotoneCheckGlyph size={size} />
        </motion.span>
      ) : (
        <motion.span
          key="copy"
          initial={{ opacity: 0, scale: 0.65 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.65 }}
          transition={{ duration: 0.16 }}
          className="inline-flex items-center justify-center"
        >
          <DuotoneCopyGlyph size={size} />
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function useCopyToClipboard() {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      globalThis.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, []);

  return { copied, copy };
}

type CopyCodeBlockProps = Readonly<{
  code: string;
  filename: string;
  hint?: string;
  compact?: boolean;
  borderless?: boolean;
  theme?: "dark" | "light";
  expandable?: boolean;
}>;

export function CopyCodeBlock({
  code,
  filename,
  compact = false,
  borderless = false,
  theme = "dark",
  expandable = false,
}: CopyCodeBlockProps) {
  const { copied, copy } = useCopyToClipboard();
  const [expanded, setExpanded] = useState(false);
  const isLight = theme === "light";

  const heightClass = expandable
    ? expanded
      ? "max-h-none"
      : "max-h-56"
    : compact
      ? "max-h-44 md:max-h-52"
      : "max-h-72 md:max-h-104";

  return (
    <div
      className={`overflow-hidden rounded-2xl ${isLight ? "bg-white" : "bg-neutral-900"}`}
    >
      <div
        className={`relative z-0 flex items-center gap-2 py-1 pr-1.5 pl-3 md:py-1.5 md:pr-2 md:pl-3.5 ${
          isLight
            ? `bg-stone-200/60 ${borderless ? "" : "border-b border-neutral-100"}`
            : `bg-neutral-900 ${borderless ? "" : "border-b border-neutral-800"}`
        }`}
      >
        <p
          className={`min-w-0 flex-1 truncate font-mono text-[11px] md:text-xs ${
            isLight ? "text-neutral-600" : "text-neutral-400"
          }`}
        >
          {filename}
        </p>

        {expandable ? (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className={`shrink-0 cursor-pointer rounded-lg px-2 py-1 font-sans text-[11px] font-medium transition-colors ${
              isLight
                ? "bg-white/80 text-neutral-600 hover:bg-white hover:text-neutral-950"
                : "bg-neutral-800 text-neutral-300 hover:text-white"
            }`}
          >
            {expanded ? "Collapse" : "Full code"}
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => copy(code)}
          aria-label={copied ? "Copied" : "Copy code"}
          className={`inline-flex size-6.5 shrink-0 cursor-pointer items-center justify-center transition-colors ${
            isLight
              ? "text-neutral-500 hover:text-neutral-950"
              : "text-neutral-300 hover:text-white"
          }`}
        >
          <AnimatedCopyIcon
            copied={copied}
            size={14}
            checkClassName={isLight ? "text-emerald-600" : "text-green-400"}
          />
        </button>
      </div>

      <div
        className={`relative z-0 ${isLight ? "bg-white" : "bg-neutral-900"}`}
      >
        <pre
          className={`scrollbar-none overflow-auto select-none ${heightClass}`}
        >
          <HighlightedCode code={code} theme={theme} borderless={borderless} />
        </pre>

        {expandable && !expanded ? (
          <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t ${
              isLight
                ? "from-white via-white/80 to-transparent"
                : "from-neutral-900 via-neutral-900/80 to-transparent"
            }`}
          />
        ) : null}
      </div>
    </div>
  );
}

function CopyIconButton({
  copied,
  onCopy,
  className,
}: Readonly<{
  copied: boolean;
  onCopy: () => void;
  className?: string;
}>) {
  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={copied ? "Copied" : "Copy example"}
      className={
        className ??
        "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
      }
    >
      <AnimatedCopyIcon
        copied={copied}
        size={13}
        checkClassName="text-emerald-600"
      />
    </button>
  );
}

function TerminalCommand({
  command,
  borderless = false,
}: Readonly<{ command: string; borderless?: boolean }>) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <div
      className={`flex items-center gap-2 rounded-xl px-3 py-2.5 ${borderless ? "bg-white" : "border border-neutral-200 bg-neutral-50"}`}
    >
      <span className="font-mono text-sm text-neutral-400 select-none">$</span>
      <code className="min-w-0 flex-1 font-mono text-sm text-neutral-800">
        {command}
      </code>
      <CopyIconButton copied={copied} onCopy={() => copy(command)} />
    </div>
  );
}

function ImportLine({
  exportName,
  importPath,
}: Readonly<{ exportName: string; importPath: string }>) {
  return (
    <p className="font-mono text-[13px] leading-6 break-all text-neutral-800">
      <span className="text-sky-700">import</span>
      <span> {"{ "}</span>
      <span className="text-violet-700">{exportName}</span>
      <span> {"}"} </span>
      <span className="text-sky-700">from</span>
      <span className="text-emerald-700"> &quot;{importPath}&quot;</span>
      <span>;</span>
    </p>
  );
}

function UsageLine({ line }: Readonly<{ line: string }>) {
  if (line.startsWith("{/*")) {
    return (
      <span className="font-mono text-[13px] leading-7 text-neutral-400 italic">
        {line}
      </span>
    );
  }

  const selfClosing = /^<(\w+)([^/>]*)\/>$/.exec(line);
  if (selfClosing) {
    const [, tag, attrs] = selfClosing;
    return (
      <span className="font-mono text-[13px] leading-7">
        <span className="text-violet-700">&lt;{tag}</span>
        <span className="text-amber-800">{attrs}</span>
        <span className="text-violet-700"> /&gt;</span>
      </span>
    );
  }

  const match = /^<(\w+)([^>]*)>(.*)<\/\1>$/.exec(line);
  if (!match) {
    return (
      <span className="font-mono text-[13px] leading-7 text-neutral-700">
        {line}
      </span>
    );
  }

  const [, tag, attrs, children] = match;

  return (
    <span className="font-mono text-[13px] leading-7">
      <span className="text-violet-700">&lt;{tag}</span>
      <span className="text-amber-800">{attrs}</span>
      <span className="text-violet-700">&gt;</span>
      <span className="text-neutral-800">{children}</span>
      <span className="text-violet-700">&lt;/{tag}&gt;</span>
    </span>
  );
}

function UsageExample({
  exportName,
  importPath,
  usage,
  borderless = false,
}: Readonly<{
  exportName: string;
  importPath: string;
  usage: string;
  borderless?: boolean;
}>) {
  const { copied, copy } = useCopyToClipboard();
  const displayUsage = usage.trim();
  const fullSnippet = `import { ${exportName} } from "${importPath}"\n\n${displayUsage}`;
  const usageBlocks = displayUsage.split(/\n\n+/).filter(Boolean);

  return (
    <div
      className={`overflow-hidden rounded-xl bg-white ${borderless ? "" : "border border-neutral-200"}`}
    >
      <div
        className={`flex items-center justify-between gap-3 px-3 py-2 md:px-4 ${borderless ? "bg-stone-100/70" : "border-b border-neutral-100 bg-neutral-50/80"}`}
      >
        <span className="font-mono text-[10px] tracking-[0.12em] text-neutral-500 uppercase">
          Example
        </span>
        <CopyIconButton copied={copied} onCopy={() => copy(fullSnippet)} />
      </div>

      <div className="space-y-3 px-3 py-3 md:px-4 md:py-4">
        <ImportLine exportName={exportName} importPath={importPath} />

        <div
          className={`max-h-72 scrollbar-none space-y-2 overflow-y-auto rounded-lg px-3 py-2.5 md:max-h-96 ${borderless ? "bg-stone-50" : "border border-neutral-100 bg-neutral-50/50"}`}
        >
          {usageBlocks.map((block, index) => (
            <div key={`${index}-${block}`} className="break-all">
              <UsageLine line={block} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function InlineCode({ children }: Readonly<{ children: string }>) {
  return (
    <code className="mx-px inline-block max-w-full rounded border border-neutral-100 bg-neutral-50 px-1.5 py-0.5 font-mono text-[0.75rem] font-medium text-rose-800 md:text-xs">
      {children}
    </code>
  );
}

type SetupGuideProps = Readonly<{
  componentFile: string;
  exportName: string;
  usage: string;
  borderless?: boolean;
}>;

export function SetupGuide({
  componentFile,
  exportName,
  usage,
  borderless = false,
}: SetupGuideProps) {
  const importPath = `@/${componentFile.replace(/\.tsx$/, "")}`;

  const steps: ReadonlyArray<{ id: string; content: ReactNode }> = [
    {
      id: "install",
      content: (
        <div className="space-y-2 text-sm text-neutral-600">
          <p>Install dependencies (including motion):</p>
          <TerminalCommand
            command="npm install clsx tailwind-merge motion"
            borderless={borderless}
          />
        </div>
      ),
    },
    {
      id: "cn",
      content: (
        <p className="text-base text-neutral-600">
          Copy <InlineCode>lib/cn.ts</InlineCode> below. Skip if you already
          have <InlineCode>cn()</InlineCode>.
        </p>
      ),
    },
    {
      id: "component",
      content: (
        <p className="text-base text-neutral-600">
          Copy the code below and create{" "}
          <InlineCode>{componentFile}</InlineCode> in your project.
        </p>
      ),
    },
    {
      id: "usage",
      content: (
        <div className="space-y-2">
          <p className="text-base text-neutral-600">Import and render:</p>
          <UsageExample
            exportName={exportName}
            importPath={importPath}
            usage={usage}
            borderless={borderless}
          />
        </div>
      ),
    },
  ];

  return (
    <section
      className={
        borderless
          ? "rounded-2xl bg-stone-100/75"
          : "rounded-xl border border-neutral-100"
      }
    >
      <div
        className={`px-4 py-3 md:px-5 ${borderless ? "" : "border-b border-neutral-100"}`}
      >
        <h2 className="text-base font-medium text-neutral-900">How to use</h2>
        <p className="mt-1 text-xs leading-relaxed text-neutral-500">
          {siteConfig.license.shortNote} {siteConfig.license.copyNote}{" "}
          <a
            href={siteConfig.license.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-neutral-700 underline decoration-neutral-300 underline-offset-2 transition-colors hover:text-neutral-900 hover:decoration-neutral-500"
          >
            {`Read the ${siteConfig.license.name} license`}
          </a>
          .
        </p>
      </div>
      <ol>
        {steps.map((step, index) => (
          <li
            key={step.id}
            className={`grid grid-cols-[1.25rem_1fr] items-start gap-x-3 px-4 py-3.5 md:gap-x-4 md:px-5 md:py-4 ${borderless ? "" : "border-b border-neutral-100 last:border-b-0"}`}
          >
            <span className="pt-0.5 font-mono text-xs text-neutral-400 tabular-nums">
              {index + 1}
            </span>
            <div className="min-w-0 text-sm leading-relaxed text-neutral-600">
              {step.content}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
