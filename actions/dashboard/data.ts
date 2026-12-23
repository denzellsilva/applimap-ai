import { auth } from "@/auth";
import prisma from "@/lib/prisma";

export async function getKPICardData() {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const userId = session.user.id;

  try {
    const statusCounts = await prisma.jobApplication.groupBy({
      by: ["status"],
      where: { userId },
      _count: { status: true },
    });

    const counts = statusCounts.reduce(
      (accumulator, item) => {
        accumulator[item.status] = item._count.status;
        return accumulator;
      },
      {} as Record<string, number>,
    );

    const applied = counts.APPLIED ?? 0;
    const interviews = counts.INTERVIEW ?? 0;
    const offers = counts.OFFER ?? 0;
    const rejected = counts.REJECTED ?? 0;

    const totalApplications = applied + interviews + offers + rejected;
    const active = applied + interviews;
    const responded = interviews + offers + rejected;
    const responseRate =
      totalApplications > 0
        ? Math.round((responded / totalApplications) * 100)
        : 0;

    return {
      totalApplications,
      active,
      interviews,
      responseRate,
    };
  } catch (error) {
    console.error("Error fetching card data:", error);
    throw new Error("Failed to fetch card data");
  }
}
