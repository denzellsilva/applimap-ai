import { NextRequest } from "next/server";
import { google } from "@ai-sdk/google";
import {
  APICallError,
  Output,
  streamText,
  createTextStreamResponse,
  toTextStream,
} from "ai";
import {
  jdAnalysisRequestSchema,
  jobAnalysisSchema,
} from "@/app/api/jd-analysis/schema";
import { buildResumeInput, ResumeInput } from "@/lib/build-resume-input";
import { z } from "zod";

const PRIMARY_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.1-flash-lite";

export const maxDuration = 30;

function isRateLimitOrTransientError(error: unknown): boolean {
  if (APICallError.isInstance(error)) {
    if (error.statusCode === 429 || error.statusCode === 503) {
      return true;
    }
    const msg = error.message.toLowerCase();
    return (
      msg.includes("429") || msg.includes("quota") || msg.includes("rate limit")
    );
  }
  return false;
}

function buildMessages(jobDescription: string, resume: ResumeInput) {
  const docxSection =
    resume.kind === "docxText"
      ? `\n\nCANDIDATE RESUME TEXT (.DOCX):\n${resume.text}`
      : resume.kind === "none"
        ? "\n\nCANDIDATE RESUME: None provided. Evaluate the job standalone and set matchScore to 0."
        : "\n\nCANDIDATE RESUME: Attached as PDF.";

  const content: Array<
    | { type: "text"; text: string }
    | { type: "file"; data: Uint8Array; mediaType: "application/pdf" }
  > = [
    {
      type: "text",
      text: `Analyze this job description against the candidate's resume.\n\nJOB DESCRIPTION:\n${jobDescription}${docxSection}`,
    },
  ];

  if (resume.kind === "pdf") {
    content.push({
      type: "file",
      data: resume.data,
      mediaType: resume.mediaType,
    });
  }

  return [{ role: "user" as const, content }];
}

function analyzeWithFallback(jobDescription: string, resume: ResumeInput) {
  const instructions =
    "You are an expert technical recruiter and resume strategist. Compare the candidate resume against the job description and return accurate, grounded insights.";
  const messages = buildMessages(jobDescription, resume);

  try {
    const result = streamText({
      model: google(PRIMARY_MODEL),
      // schema: jobAnalysisSchema,
      output: Output.object({ schema: jobAnalysisSchema }),
      instructions,
      messages,
    });
    // return { data: output, modelUsed: PRIMARY_MODEL, fellBack: false };
  } catch (error) {
    if (!isRateLimitOrTransientError(error)) {
      throw error;
    }

    const fallbackResult = streamText({
      model: google(FALLBACK_MODEL),
      // schema: jobAnalysisSchema,
      output: Output.object({ schema: jobAnalysisSchema }),
      instructions,
      messages,
    });
    // return {
    //   data: fallbackResult.object,
    //   modelUsed: FALLBACK_MODEL,
    //   fellBack: true,
    // };
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const validation = jdAnalysisRequestSchema.safeParse({
      jobDescription: formData.get("jobDescription"),
      resumeFile: formData.get("resumeFile"),
    });

    if (!validation.success) {
      return Response.json(
        {
          error: "Invalid job analysis request.",
          fieldErrors: z.flattenError(validation.error).fieldErrors,
        },
        { status: 400 },
      );
    }

    const { jobDescription, resumeFile } = validation.data;
    const resumeInput = await buildResumeInput(resumeFile);

    // const { data, modelUsed, fellBack } = await analyzeWithFallback(
    //   jobDescription.trim(),
    //   resumeInput,
    // );

    const instructions =
      "You are an expert technical recruiter and resume strategist. Compare the candidate resume against the job description and return accurate, grounded insights.";
    const messages = buildMessages(jobDescription, resumeInput);

    try {
      const result = streamText({
        model: google(PRIMARY_MODEL),
        output: Output.object({ schema: jobAnalysisSchema }),
        instructions,
        messages,
      });

      return createTextStreamResponse({
        stream: toTextStream({ stream: result.stream }),
      });
    } catch (error) {
      if (!isRateLimitOrTransientError(error)) {
        throw error;
      }

      const fallbackResult = streamText({
        model: google(FALLBACK_MODEL),
        output: Output.object({ schema: jobAnalysisSchema }),
        instructions,
        messages,
      });

      return createTextStreamResponse({
        stream: toTextStream({ stream: fallbackResult.stream }),
      });
    }

    // return Response.json({
    //   ...data,
    //   meta: { modelUsed, fellBack, resumeType: resumeInput.kind },
    // });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes("Unsupported file type") ||
        error.message.includes("5 MB") ||
        error.message.includes("readable text"))
    ) {
      return Response.json({ error: error.message }, { status: 400 });
    }

    if (APICallError.isInstance(error) && error.statusCode === 429) {
      return Response.json(
        {
          error:
            "AI rate limit reached across fallback models. Please try again shortly.",
        },
        { status: 429 },
      );
    }

    console.error("JD analysis error:", error);
    return Response.json(
      { error: "Failed to analyze job description." },
      { status: 500 },
    );
  }
}
