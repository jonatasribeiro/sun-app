import { createEarning } from "@/services/equityArea";

let earnings = [];
let sequence = 0;
const listeners = new Set();

export function listEarnings() {
  return earnings;
}

export function subscribeEarnings(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function addEarning(draft) {
  const earning = createEarning(draft, sequence);
  if (!earning) return null;
  sequence += 1;
  earnings = [...earnings, earning];
  publish();
  return earning;
}

export function mergeServerEarnings(rows) {
  const local = earnings.filter((item) => String(item.id).startsWith("earning-"));
  const incoming = Array.isArray(rows) ? rows : [];
  earnings = [...incoming, ...local];
  publish();
  return earnings;
}

export function removeEarning(id) {
  earnings = earnings.filter((item) => item.id !== id);
  publish();
  return earnings;
}

function publish() {
  listeners.forEach((listener) => listener(earnings));
}
