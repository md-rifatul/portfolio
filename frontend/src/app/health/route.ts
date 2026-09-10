import { NextResponse } from "next/server";

export async function GET() {
  return new NextResponse("<h1>Portfolio Frontend is Live</h1>", {
    status: 200,
    headers: { "Content-Type": "text/html" },
  });
}

export async function HEAD() {
  return new NextResponse(null, {
    status: 200,
    headers: { "Content-Type": "text/html" },
  });
}
