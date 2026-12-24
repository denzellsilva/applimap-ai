import { getAuthSession } from "@/lib/session";
import type { Metadata } from "next";
import { KPICardsWrapper } from "@/ui/components/dashboard/kpi-cards-wrapper";

export const metadata: Metadata = {
  title: "Dashboard",
};

export const iframeHeight = "800px";

export const description = "A sidebar with a header and a search form.";

export default async function Page() {
  const session = await getAuthSession();
  if (!session?.user?.name) {
    throw new Error("Unauthorized");
  }

  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold">Hello, {session.user.name}!</h1>
        <p className="my-0.5 text-gray-800">
          Here’s a summary of the activities relevant to you.
        </p>
      </header>
      <KPICardsWrapper />
    </>
  );
}
