
import { NextRequest, NextResponse } from "next/server";
import { randomInt } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { allocateLead } from "@/lib/allocate-lead";

const schema = z.object({
  count: z.union([
    z.literal(1),
    z.literal(10),
    z.literal(20),
  ]),
  serviceId: z.number().int().min(1).max(3),
});

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { success: false, message: "Test tools are disabled in production" },
      { status: 403 }
    );
  }

  try {
    const body = schema.parse(await request.json());

    const service = await prisma.service.findUnique({
      where: { id: body.serviceId },
    });

    if (!service || !service.isActive) {
      return NextResponse.json(
        { success: false, message: "Service not found or inactive" },
        { status: 404 }
      );
    }

    // Create all leads first, then allocate them concurrently.
    const leads = await Promise.all(
      Array.from({ length: body.count }, (_, index) =>
        prisma.lead.create({
          data: {
            customerName: `Batch Test Customer ${index + 1}`,
            mobile: String(9000000000 + randomInt(0, 999999999)),
            city: "Motihari",
            description: "Automatically generated test lead",
            serviceId: body.serviceId,
          },
        })
      )
    );

    const results = await Promise.all(
      leads.map(async (lead) => {
        try {
          const allocation = await allocateLead(lead.id);

          return {
            leadId: lead.id,
            status: allocation.success ? "ASSIGNED" : "PENDING",
            details: allocation,
          };
        } catch (error) {
          console.error(`Allocation failed for lead ${lead.id}:`, error);

          return {
            leadId: lead.id,
            status: "PENDING",
            details: "Allocation error. Lead remains saved.",
          };
        }
      })
    );

    const assigned = results.filter(
      (item) => item.status === "ASSIGNED"
    ).length;

    return NextResponse.json({
      success: true,
      message: `${leads.length} test leads created`,
      total: leads.length,
      assigned,
      pending: leads.length - assigned,
      results,
    });
  } catch (error) {
    console.error("Batch lead generation error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: "Invalid count or service ID" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Could not generate batch leads" },
      { status: 500 }
    );
  }
}
