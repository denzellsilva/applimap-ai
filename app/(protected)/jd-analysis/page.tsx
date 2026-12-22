"use client";

import { useObject } from "@ai-sdk/react";
import { useEffect, useRef, type SubmitEvent } from "react";
import { jobAnalysisSchema } from "@/app/api/jd-analysis/schema";
import { toast } from "sonner";
import {
  Check,
  FileText,
  Lightbulb,
  LoaderCircle,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/ui/components/button";
import { Field, FieldDescription, FieldLabel } from "@/ui/components/field";
import { Input } from "@/ui/components/input";
import { Textarea } from "@/ui/components/textarea";
import { MatchScore } from "@/ui/components/job-applications/match-score";

export default function Page() {
  const formDataRef = useRef<FormData | null>(null);
  const { object, submit, isLoading, error } = useObject({
    api: "/api/jd-analysis",
    schema: jobAnalysisSchema,
    fetch: async (input, init) => {
      const formData = formDataRef.current;
      if (!formData) {
        throw new Error("Form data is missing.");
      }

      const headers = new Headers(init?.headers);
      headers.delete("Content-Type");

      return fetch(input, {
        ...init,
        headers,
        body: formData,
      });
    },
  });

  useEffect(() => {
    if (error) {
      const errorJSON = JSON.parse(error.message);
      toast.error(errorJSON.error, { position: "top-center" });
    }
  }, [error]);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    formDataRef.current = new FormData(event.currentTarget);
    void submit({});
  }

  return (
    <>
      <header className="mb-5">
        <h1 className="text-2xl font-semibold">Job description analysis</h1>
        <p className="my-0.5 text-gray-800">
          Compare a resume with a job description to uncover the strongest
          matches and areas to improve.
        </p>
      </header>

      <div className="grid items-start gap-6 pb-4 lg:grid-cols-2">
        <section className="bg-card rounded-xl border p-6 shadow-sm">
          <div className="mb-6 space-y-1">
            <h2 className="text-lg font-semibold">Add your details</h2>
            <p className="text-muted-foreground text-sm">
              Paste the job description and upload your resume to get started.
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <Field>
              <FieldLabel htmlFor="jobDescription">
                Job description <span className="text-destructive">*</span>
              </FieldLabel>
              <Textarea
                className="min-h-56 resize-y"
                id="jobDescription"
                name="jobDescription"
                placeholder="Paste the job description, including responsibilities and qualifications..."
                required
              />
              <FieldDescription>
                Include the full description for a more accurate comparison.
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="resumeFile">
                Resume <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                accept=".pdf,.docx"
                className="file:bg-primary/10 file:text-primary hover:file:bg-primary/15 h-auto cursor-pointer py-3 file:mr-4 file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-sm file:font-medium"
                id="resumeFile"
                name="resumeFile"
                required
                type="file"
              />
              <FieldDescription>PDF or DOCX, up to 5 MB.</FieldDescription>
            </Field>

            <Button
              className="w-full"
              disabled={isLoading}
              size="lg"
              type="submit"
            >
              {isLoading ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Analyzing resume...
                </>
              ) : (
                <>
                  <Sparkles />
                  Analyze match
                </>
              )}
            </Button>
          </form>
        </section>

        <section
          aria-live="polite"
          className="bg-card min-h-96 rounded-xl border p-6 shadow-sm"
        >
          <div className="mb-6 space-y-1">
            <h2 className="text-lg font-semibold">Your analysis</h2>
            <p className="text-muted-foreground text-sm">
              {isLoading
                ? "Reviewing the resume against the job requirements..."
                : object
                  ? "Here’s how your resume aligns with this opportunity."
                  : "Your match score and recommendations will appear here."}
            </p>
          </div>

          {object ? (
            <div className="space-y-6">
              <div className="bg-muted/40 flex flex-col items-center gap-5 rounded-lg p-5 sm:flex-row">
                <MatchScore score={object.matchScore} />
                <div className="space-y-1 text-center sm:text-left">
                  <h3 className="font-semibold">Resume match score</h3>
                  <p className="text-muted-foreground text-sm">
                    How closely your experience aligns with the role’s
                    requirements.
                  </p>
                </div>
              </div>

              {object.summary && (
                <div className="space-y-2">
                  <h3 className="font-semibold">Summary</h3>
                  <p className="text-muted-foreground text-sm leading-6">
                    {object.summary}
                  </p>
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                {object.keySkills && object.keySkills.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="flex items-center gap-2 font-semibold">
                      <Check className="text-primary size-4" />
                      Key requirements
                    </h3>
                    <ul className="space-y-2">
                      {object.keySkills.map((skill, index) => (
                        <li
                          className="text-muted-foreground flex items-start gap-2 text-sm"
                          key={`${skill}-${index}`}
                        >
                          <span className="bg-primary mt-2 size-1.5 shrink-0 rounded-full" />
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {object.missingSkills && object.missingSkills.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="flex items-center gap-2 font-semibold">
                      <X className="text-destructive size-4" />
                      Missed Skills
                    </h3>
                    <ul className="space-y-2">
                      {object.missingSkills.map((skill, index) => (
                        <li
                          className="text-muted-foreground flex items-start gap-2 text-sm"
                          key={`${skill}-${index}`}
                        >
                          <span className="bg-destructive mt-2 size-1.5 shrink-0 rounded-full" />
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {object.resumeTips && object.resumeTips.length > 0 && (
                <div className="space-y-3 rounded-lg border p-4">
                  <h3 className="flex items-center gap-2 font-semibold">
                    <Lightbulb className="size-4 text-amber-500" />
                    Resume tips
                  </h3>
                  <ul className="space-y-2">
                    {object.resumeTips.map((tip, index) => (
                      <li
                        className="text-muted-foreground flex items-start gap-2 text-sm leading-5"
                        key={`${tip}-${index}`}
                      >
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-500" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-muted/20 flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed px-6 text-center">
              <div className="bg-primary/10 text-primary mb-4 flex size-12 items-center justify-center rounded-full">
                {isLoading ? (
                  <LoaderCircle className="size-6 animate-spin" />
                ) : (
                  <FileText className="size-6" />
                )}
              </div>
              <p className="font-medium">
                {isLoading ? "Building your analysis" : "Ready when you are"}
              </p>
              <p className="text-muted-foreground mt-1 max-w-xs text-sm">
                {isLoading
                  ? "This can take a few moments. Your results will show here."
                  : "Submit a job description and resume to see your match score."}
              </p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
