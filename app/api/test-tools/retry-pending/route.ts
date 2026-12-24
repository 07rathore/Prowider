
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { allocateLead } from "@/lib/allocate-lead";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { success: false, message: "Test tools are disabled in production" },
      { status: 403 }
    );
  }

  try {
    // Fetch up to 100 pending leads from the database.
    const pendingLeads = await prisma.lead.findMany({
      where: {
        allocationStatus: "PENDING",
      },
      orderBy: {
        createdAt: "asc",
      },
      take: 100,
      select: {
        id: true,
      },
    });

    const results = await Promise.all(
      pendingLeads.map(async (lead) => {
        try {
          const result = await allocateLead(lead.id);

          return {
            leadId: lead.id,
            status: result.success ? "ASSIGNED" : "PENDING",
            details: result,
          };
        } catch (error) {
          console.error(`Retry failed for lead ${lead.id}:`, error);

          return {
            leadId: lead.id,
            status: "PENDING",
            details: "Retry failed due to an allocation error",
          };
        }
      })
    );

    const assigned = results.filter(
      (item) => item.status === "ASSIGNED"
    ).length;

    return NextResponse.json({
      success: true,
      message: "Pending allocation retry completed",
      totalRetried: results.length,
      newlyAssigned: assigned,
      stillPending: results.length - assigned,
      results,
    });
  } catch (error) {
    console.error("Pending retry error:", error);

    return NextResponse.json(
      { success: false, message: "Could not retry pending allocations" },
      { status: 500 }
    );
  }
}
