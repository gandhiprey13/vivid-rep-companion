import { createFileRoute } from "@tanstack/react-router";
import * as data from "@/lib/exercises";

const d = data as any;
const EXERCISES: any[] = d.EXERCISES ?? d.BASE_EXERCISES ?? [];
const WORKOUTS: any[] = d.WORKOUTS ?? [];

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Accept,Mcp-Session-Id,MCP-Protocol-Version",
};
const reply = (id: any, result: any) =>
  new Response(JSON.stringify({ jsonrpc: "2.0", id, result }), { headers });
const fail = (id: any, code: number, message: string) =>
  new Response(JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } }), { headers });
const text = (v: any) => ({ content: [{ type: "text", text: JSON.stringify(v, null, 2) }] });

const TOOLS = [
  { name: "list_exercises", description: "List Pulse exercises, filter by place home/gym and area", inputSchema: { type: "object", properties: { place: { type: "string", enum: ["home", "gym"] }, area: { type: "string", enum: ["Upper body", "Core", "Legs", "Cardio"] } } } },
  { name: "get_exercise", description: "Get one exercise with cue and steps by id", inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] } },
  { name: "list_workouts", description: "List Pulse workouts, filter by place and level", inputSchema: { type: "object", properties: { place: { type: "string", enum: ["home", "gym"] }, level: { type: "string", enum: ["Beginner", "Intermediate", "Advanced"] } } } },
  { name: "get_workout", description: "Get one workout with exercise names by id", inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] } },
  { name: "build_workout", description: "Build a simple workout plan by place, area and minutes", inputSchema: { type: "object", properties: { place: { type: "string", enum: ["home", "gym"] }, area: { type: "string" }, minutes: { type: "number" } }, required: ["place"] } },
];

function callTool(name: string, a: any = {}) {
  if (name === "list_exercises")
    return EXERCISES.filter((e) => (!a.place || e.place === a.place) && (!a.area || e.area === a.area))
      .map(({ id, name, place, area, cue }: any) => ({ id, name, place, area, cue }));
  if (name === "get_exercise") {
    const e = EXERCISES.find((x) => x.id === a.id);
    if (!e) throw new Error("Exercise not found: " + a.id);
    const { image, video, ...rest } = e;
    return rest;
  }
  if (name === "list_workouts")
    return WORKOUTS.filter((w) => (!a.place || w.place === a.place) && (!a.level || w.level === a.level))
      .map(({ image, items, ...w }: any) => ({ ...w, exerciseCount: items.length }));
  if (name === "get_workout") {
    const w = WORKOUTS.find((x) => x.id === a.id);
    if (!w) throw new Error("Workout not found: " + a.id);
    const { image, ...rest } = w;
    return { ...rest, items: w.items.map((i: any) => ({ ...i, name: EXERCISES.find((e) => e.id === i.exerciseId)?.name ?? i.exerciseId })) };
  }
  if (name === "build_workout") {
    const pool = EXERCISES.filter((e) => e.place === a.place && (!a.area || e.area === a.area));
    const count = Math.max(3, Math.min(8, Math.round((a.minutes ?? 15) / 3)));
    return { place: a.place, area: a.area ?? "Any", minutes: a.minutes ?? 15, rounds: 2, restSeconds: 20,
      exercises: pool.slice(0, count).map((e: any) => ({ id: e.id, name: e.name, area: e.area, seconds: 40, cue: e.cue })) };
  }
  throw new Error("Unknown tool: " + name);
}

export const Route = createFileRoute("/mcp")({
  server: {
    handlers: {
      GET: async () => new Response(JSON.stringify({ name: "pulse-fitness", version: "1.0.0", tools: TOOLS.map((t) => t.name) }), { headers }),
      OPTIONS: async () => new Response(null, { status: 204, headers }),
      POST: async ({ request }: any) => {
        let body: any;
        try { body = await request.json(); } catch { return fail(null, -32700, "Parse error"); }
        const { id, method, params } = body ?? {};
        if (method?.startsWith("notifications/")) return new Response(null, { status: 202, headers });
        if (method === "initialize")
          return reply(id, { protocolVersion: params?.protocolVersion ?? "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "pulse-fitness", version: "1.0.0" } });
        if (method === "ping") return reply(id, {});
        if (method === "tools/list") return reply(id, { tools: TOOLS });
        if (method === "tools/call") {
          try { return reply(id, text(callTool(params?.name, params?.arguments))); }
          catch (e: any) { return reply(id, { ...text({ error: e.message }), isError: true }); }
        }
        return fail(id, -32601, "Method not found: " + method);
      },
    },
  },
});
