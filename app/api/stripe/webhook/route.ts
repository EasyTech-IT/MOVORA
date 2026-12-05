import { NextResponse } from "next/server";

export async function POST(request: Request) {
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "Webhook endpoint is not configured." },
      { status: 503 },
    );
  }

  if (!request.headers.get("stripe-signature")) {
    return NextResponse.json(
      { error: "Missing stripe-signature." },
      { status: 400 },
    );
  }

  return NextResponse.json(
    { error: "Webhook event processing is not implemented." },
    { status: 503 },
  );
}
