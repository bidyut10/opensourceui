"use client";

import { useCallback, useState } from "react";

import { OtpBoxedInput } from "@/components/otp/otp-boxed-input";

const DEMO_CODE = "482910";

export function OtpBoxedInputShowcase() {
  const [error, setError] = useState(false);

  const handleChange = useCallback(() => setError(false), []);
  const handleComplete = useCallback((value: string) => {
    setError(value !== DEMO_CODE);
  }, []);

  return (
    <OtpBoxedInput
      autoFocus={false}
      destination="s•••@icloud.com"
      error={error}
      onChange={handleChange}
      onComplete={handleComplete}
    />
  );
}
