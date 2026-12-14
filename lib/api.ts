export async function api(action: string, data?: unknown): Promise<boolean> {
  try {
    const r = await fetch("/api/db", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, data }) });
    return r.ok;
  } catch {
    return false;
  }
}
export const getDb = () => fetch("/api/db", { cache: "no-store" }).then((r) => r.json());
