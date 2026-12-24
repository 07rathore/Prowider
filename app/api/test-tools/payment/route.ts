
import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "crypto";
import { z } from "zod";

const schema = z.object({
  paymentId: z.number().int().positive(),
  scenario: z.enum(["SUCCESS", "FAILED", "DUPLICATE", "INVALID"]),
});

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { success: false, message: "Test tools are disabled in production" },
      { status: 403 }
    );
  }

  try {
    const { paymentId, scenario } = schema.parse(await request.json());
    const secret = process.env.PAYMENT_WEBHOOK_SECRET;

    if (!secret) {
      return NextResponse.json(
        { success: false, message: "Webhook secret is not configured" },
        { status: 500 }
      );
    }

    const payload = {
      eventId: `test_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      paymentId,
      status: scenario === "FAILED" ? "FAILED" : "SUCCESS",
    };

    const rawBody = JSON.stringify(payload);

    const signature = createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    const url = `${request.nextUrl.origin}/api/webhook/payment-success`;

    async function sendEvent(requestSignature: string) {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-payment-signature": requestSignature,
        },
        body: rawBody,
        cache: "no-store",
      });

      return {
        status: response.status,
        body: await response.json(),
      };
    }

    if (scenario === "INVALID") {
      const result = await sendEvent("0".repeat(64));

      return NextResponse.json({
        success: result.status === 401,
        scenario,
        result,
      });
    }

    const first = await sendEvent(signature);

    if (scenario === "DUPLICATE") {
      const second = await sendEvent(signature);

      return NextResponse.json({
        success: first.status === 200 && second.status === 200,
        scenario,
        first,
        second,
      });
    }

    return NextResponse.json({
      success: first.status === 200,
      scenario,
      result: first,
    });
  } catch (error) {
    console.error("Test payment error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: "Invalid test input" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Payment simulation failed" },
      { status: 500 }
    );
  }
}
