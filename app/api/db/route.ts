import { promises as fs } from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { PASS, TOKEN, USER } from "@/lib/auth";

export const dynamic = "force-dynamic";
const FILE = path.join(process.cwd(), "data", "db.json");
const read = async () => JSON.parse(await fs.readFile(FILE, "utf8"));
const write = (db: unknown) => fs.writeFile(FILE, JSON.stringify(db, null, 2));
const isAdmin = (r: NextRequest) => r.cookies.get("admin")?.value === TOKEN;
const fail = (status: number) => NextResponse.json({ ok: false }, { status });

export async function GET(req: NextRequest) {
  const db = await read();
  const admin = isAdmin(req);
  const n = db.ratings.length;
  return NextResponse.json({
    admin,
    products: db.products,
    orders: admin ? db.orders : [],
    rating: { count: n, avg: n ? db.ratings.reduce((a: number, b: number) => a + b, 0) / n : 0 },
  });
}

// cola simple para que dos escrituras no se pisen
let queue: Promise<unknown> = Promise.resolve();

export async function POST(req: NextRequest) {
  const { action, data } = await req.json();

  if (action === "login") {
    if (data?.user !== USER || data?.pass !== PASS) return fail(401);
    const res = NextResponse.json({ ok: true });
    res.cookies.set("admin", TOKEN, { httpOnly: true, sameSite: "strict", path: "/" });
    return res;
  }
  if (action === "logout") {
    const res = NextResponse.json({ ok: true });
    res.cookies.delete("admin");
    return res;
  }
  if (!["order", "rate"].includes(action) && !isAdmin(req)) return fail(401);

  const job = queue.then(async () => {
    const db = await read();
    if (action === "addProduct") db.products.unshift(data);
    else if (action === "removeProduct") db.products = db.products.filter((p: { id: string }) => p.id !== data);
    else if (action === "order") db.orders.push({ id: `o${Date.now()}`, date: new Date().toISOString(), lines: data });
    else if (action === "clearOrders") db.orders = [];
    else if (action === "rate" && Number.isInteger(data) && data >= 0 && data <= 5) db.ratings.push(data);
    else return fail(400);
    await write(db);
    return NextResponse.json({ ok: true });
  });
  queue = job.catch(() => {});
  return job;
}
