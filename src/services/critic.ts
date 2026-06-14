import { Command } from "@tauri-apps/plugin-shell";

export interface CriticResult {
  stdout: string;
  stderr: string;
  isMock: boolean;
  code: number | null;
}

/**
 * Runs the prompt critic CLI command on the compiled prompt string.
 * Falls back to a local heuristic critic report if Tauri execution fails.
 */
export async function runCritic(compiledPrompt: string): Promise<CriticResult> {
  try {
    // Attempt to execute the 'claude' command defined in capabilities
    const command = Command.create("claude", ["-p", "critic", compiledPrompt]);
    const output = await command.execute();

    // Check if the command execution output shows a skill lookup failure (AGY SDK CLI conflict)
    if (
      output.stdout.includes("available skills list") ||
      output.stdout.includes("don't see a skill named") ||
      output.stderr.includes("available skills list")
    ) {
      throw new Error("AGY SDK CLI conflict detected");
    }

    return {
      stdout: output.stdout,
      stderr: output.stderr,
      isMock: false,
      code: output.code
    };
  } catch (error) {
    console.warn(
      "Tauri Shell execution failed (likely CLI not installed). Falling back to mock critic analyzer. Error details:",
      error
    );

    const simulatedStdout = simulateCriticAnalysis(compiledPrompt);

    return {
      stdout: simulatedStdout,
      stderr: "",
      isMock: true,
      code: 0
    };
  }
}

/**
 * Formats a mock markdown analysis grading the compiled prompt.
 */
function simulateCriticAnalysis(prompt: string): string {
  const lowercasePrompt = prompt.toLowerCase();

  // Heuristics
  const hasRole = /\b(you are|act as|persona|role|expert|specialist|critic)\b/i.test(
    lowercasePrompt
  );
  const hasFormatting = /\b(format|markdown|bullet|xml|json|output|headings|layout|table|css)\b/i.test(
    lowercasePrompt
  );
  const hasConstraints = /\b(dont|don't|never|avoid|constraint|rules|restrict|no placeholders|strict)\b/i.test(
    lowercasePrompt
  );
  
  let score = 5.0;
  if (hasRole) score += 2.0;
  if (hasFormatting) score += 1.5;
  if (hasConstraints) score += 1.5;
  score = Math.min(10.0, score);

  const reviews: string[] = [];

  if (hasRole) {
    reviews.push(
      "- **[PASS] Role & Persona**: A clear system persona was detected. Establishing a role guides the model's tone and domain expertise."
    );
  } else {
    reviews.push(
      "- **[FAIL] Missing Persona**: The prompt does not state a system persona. Add a clear role (e.g., 'You are a Senior Desktop Architect...')."
    );
  }

  if (hasFormatting) {
    reviews.push(
      "- **[PASS] Output Formatting**: The prompt specifies formatting requirements (markdown, JSON, etc.), leading to structured responses."
    );
  } else {
    reviews.push(
      "- **[FAIL] Missing Format**: The prompt lacks output styling rules. Specify how you want the output structured (e.g. 'Use markdown tables')."
    );
  }

  if (hasConstraints) {
    reviews.push(
      "- **[PASS] Negative Constraints**: Negative limitations are set (e.g., 'never', 'do not'), preventing common hallucination and fluff patterns."
    );
  } else {
    reviews.push(
      "- **[WARNING] No Constraints**: No guardrails or negative constraints found. Consider adding guidelines for what the LLM should *not* do."
    );
  }

  if (prompt.trim().length < 150) {
    reviews.push(
      "- **[WARNING] Low Detail**: The prompt is brief. Add few-shot examples or specify exact input variables to yield higher quality results."
    );
  } else {
    reviews.push(
      "- **[PASS] Prompt Length**: The compiled prompt has a robust instruction length, providing ample context for the model."
    );
  }

  return `===========================================================
                PROMPT MASON - CRITIC ANALYSIS
===========================================================
[SYSTEM STATUS] Mock Mode: Tauri shell command failed (CLI not found).
[PROMPT SCORE]  ${score.toFixed(1)} / 10.0

### Critique Report
Your compiled prompt is ${
    score >= 8.5
      ? "exceptional and ready for production pipelines."
      : score >= 6.5
      ? "decent, but has several structural areas to improve."
      : "highly barebones. It requires formatting structure and role direction."
  }

### Detailed Checklist:
${reviews.join("\n")}

### Recommended Improvements:
${
  !hasRole
    ? "1. Prepend a system directive (e.g., 'You are a strict code quality validator...').\n"
    : ""
}${
  !hasFormatting
    ? "2. Append output schema parameters (e.g., 'Output JSON schema...').\n"
    : ""
}${
  !hasConstraints
    ? "3. Specify negative filters (e.g., 'Do not output verbose intro/outro text').\n"
    : ""
}4. Run this compiled template with low temperature (~0.2) to evaluate instruction compliance.`;
}
