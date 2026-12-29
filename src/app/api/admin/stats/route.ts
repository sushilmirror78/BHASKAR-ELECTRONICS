import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getAdminSession } from "@/lib/auth";
import { Inquiry } from "@/models/Inquiry";
import { Service } from "@/models/Service";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const [totalInquiries, newCount, contactedCount, inProgressCount, completedCount, cancelledCount, totalServices, activeServices] =
      await Promise.all([
        Inquiry.countDocuments(),
        Inquiry.countDocuments({ status: "New" }),
        Inquiry.countDocuments({ status: "Contacted" }),
        Inquiry.countDocuments({ status: "In Progress" }),
        Inquiry.countDocuments({ status: "Completed" }),
        Inquiry.countDocuments({ status: "Cancelled" }),
        Service.countDocuments(),
        Service.countDocuments({ isActive: true }),
      ]);

    return NextResponse.json({
      stats: {
        totalInquiries,
        newCount,
        contactedCount,
        inProgressCount,
        completedCount,
        cancelledCount,
        totalServices,
        activeServices,
      },
    });
  } catch (err) {
    console.error("GET /api/admin/stats error:", err);
    return NextResponse.json(
      { error: "Failed to load statistics." },
      { status: 500 }
    );
  }
}
