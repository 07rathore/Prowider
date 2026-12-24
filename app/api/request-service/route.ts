
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { allocateLead } from "@/lib/allocate-lead";

const requestSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  mobile: z.string().trim().regex(/^\+?[0-9]{10,15}$/),
  city: z.string().trim().min(2).max(100),
  serviceId: z.number().int().min(1).max(3),
  description: z.string().trim().min(5).max(1000),
});

export async function POST(request: Request) {
  try {
    // 1. Read and validate incoming JSON.
    const body = await request.json();
    const validation = requestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    // 2. Confirm the requested service exists and is active.
    const service = await prisma.service.findFirst({
      where: {
        id: data.serviceId,
        isActive: true,
      },
    });

    if (!service) {
      return NextResponse.json(
        { success: false, message: "Service unavailable" },
        { status: 400 }
      );
    }

    // 3. Save the lead.
    const lead = await prisma.lead.create({
      data: {
        customerName: data.customerName,
        mobile: data.mobile,
        city: data.city,
        serviceId: data.serviceId,
        description: data.description,
      },
    });

    // 4. Attempt automatic allocation.
    try {
      const allocation = await allocateLead(lead.id);

      return NextResponse.json(
        {
          success: true,
          message: allocation.success
            ? "Request submitted and providers assigned"
            : "Request submitted and is awaiting provider availability",
          leadId: lead.id,
          allocation,
        },
        { status: 201 }
      );
    } catch (error) {
      console.error("Allocation error:", error);

      return NextResponse.json(
        {
          success: true,
          message: "Request saved; allocation requires retry",
          leadId: lead.id,
          allocationStatus: "PENDING",
        },
        { status: 201 }
      );
    }
  } catch (error: unknown) {
    // 5. Handle duplicate mobile + service combination.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "You have already requested this service using this mobile number.",
        },
        { status: 409 }
      );
    }

    console.error("Request submission error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
