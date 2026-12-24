const ALLOW = "Content-Type, Authorization";
export function cors(res: Response) {
  const headers = new Headers(res.headers);
  headers.set("Access-Control-Allow-Origin", "*");
  headers.set("Access-Control-Allow-Headers", ALLOW);
  headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  return new Response(res.body, { status: res.status, headers });
}
export function preflight() {
  return cors(new Response(null, { status: 204 }));
}
export const accountsReady = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);
export const dataReady = () => accountsReady() && !!(process.env.SUPABASE_SECRET_KEY && process.env.DATA_KEY_V1);
