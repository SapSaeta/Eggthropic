"use client";
import { readProgress, writeProgress } from "@/lib/account/storage";
import { useSyncExternalStore } from "react";

import { record } from "@/components/eggs/store";


const changed = "architect-progress";
let fallback: string | undefined;

function snapshot() {
  if (fallback !== undefined) return fallback;
  try {
    return readProgress("architect") ?? "";
  } catch {
    return "";
  }
}
function subscribe(update: () => void) {
  window.addEventListener(changed, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(changed, update);
    window.removeEventListener("storage", update);
  };
}
function parse(raw: string) {
  return new Set(raw.split(",").filter(Boolean));
}
export function useProgress() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  function mark(id: string, completed = true) {
    const done = parse(snapshot());
    if (done.has(id) === completed) return;
    if (completed) done.add(id);
    else done.delete(id);
    record("case-" + id, completed);
    const next = Array.from(done).join(",");
    try {
      writeProgress("architect", next);
      fallback = undefined;
    } catch {
      fallback = next;
    }
    window.dispatchEvent(new Event(changed));
  }
  return { done: parse(raw), mark, temporary: fallback !== undefined };
}
