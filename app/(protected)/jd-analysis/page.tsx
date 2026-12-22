import type { Metadata } from "next";
import { JDAnalysisForm } from "@/ui/components/jd-analysis/jd-analysis-form";

export const metadata: Metadata = {
  title: "JD Analysis",
};

export default function Page() {
  return (
    <>
      <header className="mb-5">
        <h1 className="text-2xl font-semibold">Job description analysis</h1>
        <p className="my-0.5 text-gray-800">
          Compare a resume with a job description to uncover the strongest
          matches and areas to improve.
        </p>
      </header>
      <JDAnalysisForm />
    </>
  );
}
