import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";

export async function GET() {
  try {
    const conn = await connectDB();
    const state = conn.connection.readyState;
    return NextResponse.json({
      status: state === 1 ? "ok" : "degraded",
      database: state === 1 ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Health check error:", err);
    return NextResponse.json(
      { status: "error", database: "unreachable" },
      { status: 503 }
    );
  }
}
