import { z } from "zod";

const DOCX_MIME_TYPE =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export const jdAnalysisRequestSchema = z.object({
  jobDescription: z.string().trim().min(1, "Job description is required."),
  resumeFile: z
    .file("Resume file is required.")
    .min(1, "Resume file cannot be empty.")
    .mime(
      ["application/pdf", DOCX_MIME_TYPE],
      "Resume must be a PDF or DOCX file.",
    ),
});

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
