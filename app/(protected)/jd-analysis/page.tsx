"use client";

import { useObject } from "@ai-sdk/react";
import { useRef, type SubmitEvent } from "react";
import { jobAnalysisSchema } from "@/app/api/jd-analysis/schema";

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

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    formDataRef.current = new FormData(event.currentTarget);
    void submit({});
  }

  return (
    <main>
      <h1>Job description analysis</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="jobDescription">Job description</label>
          <textarea id="jobDescription" name="jobDescription" required />
        </div>
        <div>
          <label htmlFor="resumeFile">Resume *</label>
          <input
            id="resumeFile"
            name="resumeFile"
            type="file"
            accept=".pdf,.docx"
            required
          />
        </div>
        <button type="submit" disabled={isLoading}>
          {isLoading ? "Analyzing..." : "Analyze"}
        </button>
      </form>

      {error && <p role="alert">{error.message}</p>}
      {object && <pre>{JSON.stringify(object, null, 2)}</pre>}
    </main>
  );
}
