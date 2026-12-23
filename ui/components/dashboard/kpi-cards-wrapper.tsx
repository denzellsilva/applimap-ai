import { getKPICardData } from "@/actions/dashboard/data";
import {
  BriefcaseBusiness,
  ChartNoAxesCombined,
  FileText,
  MessageSquareText,
} from "lucide-react";
import { Card, CardDescription } from "@/ui/components/card";

export async function KPICardsWrapper() {
  const { totalApplications, active, interviews, responseRate } =
    await getKPICardData();

  const metrics = [
    {
      label: "Total applications",
      value: totalApplications,
      icon: FileText,
      iconClassName: "bg-violet-100 text-violet-600",
    },
    {
      label: "Active applications",
      value: active,
      icon: BriefcaseBusiness,
      iconClassName: "bg-blue-100 text-blue-600",
    },
    {
      label: "Interviews",
      value: interviews,
      icon: MessageSquareText,
      iconClassName: "bg-amber-100 text-amber-700",
    },
    {
      label: "Response rate",
      value: `${responseRate}%`,
      icon: ChartNoAxesCombined,
      iconClassName: "bg-emerald-100 text-emerald-700",
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(({ label, value, icon: Icon, iconClassName }) => (
        <Card key={label} size="sm" className="flex-row items-center gap-3 p-4">
          <div
            className={`flex size-10 shrink-0 items-center justify-center rounded-full ${iconClassName}`}
          >
            <Icon aria-hidden="true" className="size-5" />
          </div>
          <div>
            <span className="text-2xl leading-none font-semibold">{value}</span>
            <CardDescription className="mt-1 text-xs leading-tight">
              {label}
            </CardDescription>
          </div>
        </Card>
      ))}
    </div>
  );
}
