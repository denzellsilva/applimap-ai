import { z } from "zod";

export const jobAnalysisSchema = z.object({
  matchScore: z.number().min(0).max(100),
  summary: z.string(),
  keySkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  resumeTips: z.array(z.string()),
  // recommendedCoverLetterOpener: z.string(),
});

export type JobAnalysis = z.infer<typeof jobAnalysisSchema>;
