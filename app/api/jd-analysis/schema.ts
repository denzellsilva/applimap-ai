import { z } from "zod";

export const jobAnalysisSchema = z.object({
  matchScore: z
    .number()
    .min(0)
    .max(100)
    .describe(
      "How well the resume evidence matches the job requirements, from 0 to 100.",
    ),
  summary: z
    .string()
    .describe(
      "A concise comparison of the job requirements and candidate evidence.",
    ),
  keySkills: z
    .array(
      z
        .string()
        .describe("A skill or qualification required or preferred by the job."),
    )
    .describe(
      "Skills and qualifications requested by the job description, not skills taken from the resume.",
    ),
  missingSkills: z
    .array(
      z
        .string()
        .describe(
          "A job requirement without supporting evidence in the resume.",
        ),
    )
    .describe(
      "Job requirements from keySkills that are not evidenced in the candidate's resume.",
    ),
  resumeTips: z
    .array(z.string())
    .describe(
      "Specific, truthful suggestions for aligning the resume with the job requirements.",
    ),
  // recommendedCoverLetterOpener: z.string(),
});

export type JobAnalysis = z.infer<typeof jobAnalysisSchema>;
