
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const schema = z.object({
  providerId: z.number().int().positive(),
});

export async function POST(request: NextRequest) {
  try {
    const body = schema.parse(await request.json());

    const provider = await prisma.provider.findUnique({
      where: { id: body.providerId },
    });

    if (!provider) {
      return NextResponse.json(
        { success: false, message: "Provider not found" },
        { status: 404 }
      );
    }

    // Demo subscription amount: ₹499 (49900 paise).
    const amountPaise = 49900;

    const result = await prisma.$transaction(async (tx) => {
      const subscription = await tx.subscription.create({
        data: {
          providerId: provider.id,
          amountPaise,
          status: "PENDING",
        },
      });

      const payment = await tx.payment.create({
        data: {
          subscriptionId: subscription.id,
          amountPaise,
          status: "PENDING",
        },
      });

      return { subscription, payment };
    });

    return NextResponse.json(
      {
        success: true,
        message: "Subscription created. Payment is pending.",
        subscriptionId: result.subscription.id,
        paymentId: result.payment.id,
        amountPaise,
        currency: "INR",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Subscription error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: "Invalid provider ID" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Could not create subscription" },
      { status: 500 }
    );
  }
}
