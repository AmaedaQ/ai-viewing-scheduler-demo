"use client";
import { useState } from "react";

export default function CopyLink() {
  const [label, setLabel] = useState("Copy link to this home");
  return (
    <button className="text-sm font-semibold underline underline-offset-4" onClick={async () => {
      try { await navigator.clipboard.writeText(window.location.origin + window.location.pathname); setLabel("Link copied"); }
      catch { setLabel("Copy it from the address bar"); }
      setTimeout(() => setLabel("Copy link to this home"), 2500);
    }}><span role="status">{label}</span></button>
  );
}
