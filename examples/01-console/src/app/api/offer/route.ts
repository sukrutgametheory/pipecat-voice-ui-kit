import { NextRequest, NextResponse } from "next/server";

const DEFAULT_OFFER_URL =
  "https://pipecat-voice-agent.onrender.com/api/offer";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const endpoint = process.env.PIPECAT_OFFER_URL ?? DEFAULT_OFFER_URL;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (process.env.PIPECAT_API_KEY) {
      headers["Authorization"] = `Bearer ${process.env.PIPECAT_API_KEY}`;
    }

    const upstreamResponse = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      cache: "no-store",
      signal: request.signal,
    });

    const data = await upstreamResponse
      .json()
      .catch(() => ({ error: "Invalid JSON from upstream" }));

    if (!upstreamResponse.ok) {
      return NextResponse.json(
        { error: data?.error ?? "Upstream Pipecat server error" },
        { status: upstreamResponse.status },
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error in /api/offer proxy:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
