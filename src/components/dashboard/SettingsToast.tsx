"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export function SettingsToast() {
  const searchParams = useSearchParams();
  const [message, setMessage] = useState<{ type: "success" | "canceled"; text: string } | null>(null);

  useEffect(() => {
    const success = searchParams.get("success");
    const canceled = searchParams.get("canceled");
    if (success === "1") {
      setMessage({ type: "success", text: "Payment successful. Your plan has been updated." });
    } else if (canceled === "1") {
      setMessage({ type: "canceled", text: "Checkout was canceled." });
    } else {
      setMessage(null);
    }
  }, [searchParams]);

  if (!message) return null;

  return (
    <div
      className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
        message.type === "success"
          ? "border-green-200 bg-green-50 text-green-800"
          : "border-slate-200 bg-slate-100 text-slate-700"
      }`}
    >
      {message.text}
    </div>
  );
}
