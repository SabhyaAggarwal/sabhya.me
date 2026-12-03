// Custom analytics events (see public/a.js). No-op until the beacon loads.
export function track(name: string, props?: Record<string, unknown>) {
  (window as unknown as { sa?: (n: string, p?: Record<string, unknown>) => void }).sa?.(name, props);
}
