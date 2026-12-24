
import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { z } from "zod";

const schema = z.object({
  eventId: z.string().min(1),
  paymentId: z.number().int().positive(),
  status: z.enum(["SUCCESS", "FAILED"]),
});

export async function POST(request: NextRequest) {
  try {
    const secret = process.env.PAYMENT_WEBHOOK_SECRET;

    if (!secret) {
      return NextResponse.json(
        { success: false, message: "Webhook secret is not configured" },
        { status: 500 }
      );
    }

    // Read the exact raw request body for signature verification.
    const rawBody = await request.text();
    const signature = request.headers.get("x-payment-signature") ?? "";

    const expected = createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    // Reject malformed signatures before comparing them.
    if (!/^[a-fA-F0-9]{64}$/.test(signature)) {
      return NextResponse.json(
        { success: false, message: "Invalid signature" },
        { status: 401 }
      );
    }

    const receivedBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(expected, "hex");

    if (!timingSafeEqual(receivedBuffer, expectedBuffer)) {
      return NextResponse.json(
        { success: false, message: "Invalid signature" },
        { status: 401 }
      );
    }

    // Parse and validate only after signature verification.
    let body: z.infer<typeof schema>;

    try {
      body = schema.parse(JSON.parse(rawBody));
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid webhook payload" },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: { id: body.paymentId },
        include: { subscription: true },
      });

      if (!payment) {
        return { notFound: true };
      }

      // Unique eventId prevents processing the same event twice.
      await tx.paymentEvent.create({
        data: {
          eventId: body.eventId,
          paymentId: payment.id,
          eventType: body.status,
          payload: body as Prisma.InputJsonValue,
          signatureValid: true,
          processedAt: new Date(),
        },
      });

      // Only the first event can change a pending payment.
      const updated = await tx.payment.updateMany({
        where: {
          id: payment.id,
          status: "PENDING",
        },
        data: {
          status: body.status,
          processedAt: new Date(),
        },
      });

      if (updated.count === 0) {
        return {
          alreadyProcessed: true,
          paymentStatus: payment.status,
        };
      }

      if (body.status === "SUCCESS") {
        const now = new Date();
        const expiresAt = new Date(now);
        expiresAt.setDate(expiresAt.getDate() + 30);

        await tx.subscription.update({
          where: { id: payment.subscriptionId },
          data: {
            status: "ACTIVE",
            startedAt: now,
            expiresAt,
          },
        });

        // Reset provider quota only on the first successful payment.
        await tx.provider.update({
          where: { id: payment.subscription.providerId },
          data: {
            monthlyQuota: 10,
            quotaUsed: 0,
          },
        });
      } else {
        await tx.subscription.update({
          where: { id: payment.subscriptionId },
          data: { status: "FAILED" },
        });
      }

      return {
        processed: true,
        paymentStatus: body.status,
      };
    });

    if ("notFound" in result) {
      return NextResponse.json(
        { success: false, message: "Payment not found" },
        { status: 404 }
      );
    }

    if ("alreadyProcessed" in result) {
      return NextResponse.json({
        success: true,
        message: "Payment was already processed",
        paymentStatus: result.paymentStatus,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Payment event processed",
      paymentStatus: result.paymentStatus,
    });
  } catch (error) {
    // A repeated event ID violates the database unique constraint.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json({
        success: true,
        message: "Duplicate webhook event ignored",
      });
    }

    console.error("Payment webhook error:", error);

    return NextResponse.json(
      { success: false, message: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
