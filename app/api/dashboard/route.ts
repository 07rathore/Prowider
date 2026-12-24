
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const [providers, leads, services] = await Promise.all([
      prisma.provider.findMany({
        include: {
          services: { include: { service: true } },
        },
        orderBy: { code: "asc" },
      }),

      prisma.lead.findMany({
        include: {
          service: true,
          assignments: {
            include: { provider: true },
          },
        },
        orderBy: { createdAt: "desc" },
      }),

      prisma.service.findMany({
        orderBy: { id: "asc" },
      }),
    ]);

    return NextResponse.json({
      success: true,
      providers,
      leads,
      services,
    });
  } catch (error) {
    console.error("Dashboard API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load dashboard" },
      { status: 500 }
    );
  }
}
