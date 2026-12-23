"use client";

import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { useEffect } from "react";

import { capturePostHogException } from "@/lib/analytics/client/posthog";

type GlobalErrorProps = Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>;

/** Root crash boundary — same minimal layout with inline styles. */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    Sentry.captureException(error);
    capturePostHogException(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
          color: "#171717",
          background: "#fff",
        }}
      >
        <main
          id="main-content"
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "4rem 1.5rem",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{ width: "100%", maxWidth: "28rem", textAlign: "center" }}
          >
            <Link
              href="/"
              aria-label="Opensource UI home"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "1.5rem",
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="28"
                height="28"
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="global-err-logo-bg"
                    x1="0"
                    y1="0"
                    x2="64"
                    y2="64"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#60A5FA" />
                    <stop offset="50%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#3982FE" />
                  </linearGradient>
                </defs>
                <rect
                  x="1"
                  y="1"
                  width="62"
                  height="62"
                  rx="17"
                  fill="url(#global-err-logo-bg)"
                  stroke="#2563EB"
                  strokeWidth="2"
                />
                <g transform="translate(9.14 9.14) scale(1.905)" fill="#FFFFFF">
                  <path d="M12 2c-2.2 0-4 1.8-4 4 0 1.1.45 2.1 1.17 2.83L12 12l2.83-3.17A3.98 3.98 0 0 0 16 6c0-2.2-1.8-4-4-4z" />
                  <path d="M22 12c0-2.2-1.8-4-4-4-1.1 0-2.1.45-2.83 1.17L12 12l3.17 2.83A3.98 3.98 0 0 0 18 16c2.2 0 4-1.8 4-4z" />
                  <path d="M12 22c2.2 0 4-1.8 4-4 0-1.1-.45-2.1-1.17-2.83L12 12l-2.83 3.17A3.98 3.98 0 0 0 8 18c0 2.2 1.8 4 4 4z" />
                  <path d="M2 12c0 2.2 1.8 4 4 4 1.1 0 2.1-.45 2.83-1.17L12 12 8.83 9.17A3.98 3.98 0 0 0 6 8c-2.2 0-4 1.8-4 4z" />
                  <circle cx="12" cy="12" r="2.4" fill="#3982FE" />
                </g>
              </svg>
            </Link>
            <h1
              style={{
                margin: 0,
                fontSize: "1.75rem",
                fontWeight: 400,
                letterSpacing: "-0.03em",
                color: "#1c1917",
              }}
            >
              Something went wrong
            </h1>
            <p
              style={{
                margin: "0.625rem auto 0",
                maxWidth: "24rem",
                fontSize: "0.875rem",
                lineHeight: 1.6,
                color: "#78716c",
              }}
            >
              This page hit a snag. Try again, or go home.
            </p>
            <div
              style={{
                marginTop: "1.75rem",
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: "1.25rem",
              }}
            >
              <button
                type="button"
                onClick={reset}
                style={{
                  padding: 0,
                  border: 0,
                  background: "none",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  color: "#171717",
                  textDecoration: "underline",
                  textUnderlineOffset: "4px",
                  textDecorationColor: "#d4d4d4",
                  cursor: "pointer",
                }}
              >
                Try again
              </button>
              <Link
                href="/"
                style={{
                  fontSize: "0.875rem",
                  color: "#737373",
                  textDecoration: "underline",
                  textUnderlineOffset: "4px",
                  textDecorationColor: "#e5e5e5",
                }}
              >
                Home
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
