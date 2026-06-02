import { GenerationRun } from '../types/generation';

/**
 * Downloads a string content as a local file in the browser.
 */
function downloadFile(content: string, filename: string, contentType: string) {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Exports a single run as an industry-standard JSON file.
 */
export function exportRunToJSON(run: GenerationRun) {
  const dataStr = JSON.stringify(run, null, 2);
  const safeName = (run.name || 'generation').toLowerCase().replace(/\s+/g, '_');
  downloadFile(dataStr, `${safeName}_${run.id}.json`, 'application/json');
}

/**
 * Exports a single run as a beautiful Markdown report block.
 */
export function exportRunToMarkdown(run: GenerationRun) {
  const md = `# DevJam AI Experiment: ${run.name || 'Generation Run'}
- **Date**: ${new Date(run.createdAt).toLocaleString()}
- **Model**: \`${run.model}\`
- **Latency**: \`${run.response.latencyMs} ms\`
- **Token Usage**: ${run.response.usage.totalTokens} tokens (Prompt: ${run.response.usage.inputTokens}, Completion: ${run.response.usage.outputTokens})
- **Cost Estimate**: ${run.response.costEstimate !== undefined ? `$${run.response.costEstimate.toFixed(6)}` : 'Free Simulator'}

## Generation Hyperparameters
| Parameter | Value | Range / Guide |
| :--- | :--- | :--- |
| **Temperature** | \`${run.hyperparameters.temperature.toFixed(2)}\` | 0.0 - 2.0 (creativity dial) |
| **Top-P (Nucleus)** | \`${run.hyperparameters.topP.toFixed(2)}\` | 0.0 - 1.0 (cumulative cut-off) |
| **Max Tokens** | \`${run.hyperparameters.maxTokens}\` | 50 - 1000 (length cap) |
| **Frequency Penalty** | \`${run.hyperparameters.frequencyPenalty ?? 0.0}\` | -2.0 - 2.0 (repetition tax) |
| **Presence Penalty** | \`${run.hyperparameters.presencePenalty ?? 0.0}\` | -2.0 - 2.0 (topic entry reward) |
| **Seed** | \`${run.hyperparameters.seed ?? 'Random'}\` | Determinism tracker |

## Prompts Context
### System Instruction
\`\`\`txt
${run.systemPrompt || 'None'}
\`\`\`

### User Prompt
\`\`\`txt
${run.prompt}
\`\`\`

## Model Completion Output
\`\`\`markdown
${run.response.output}
\`\`\`

---
*Generated via Hyperparameter Playground — DevJam AI Foundation series.*
`;

  const safeName = (run.name || 'generation').toLowerCase().replace(/\s+/g, '_');
  downloadFile(md, `${safeName}_${run.id}.md`, 'text/markdown');
}

/**
 * Exports multiple runs as a spreadsheet-friendly CSV table.
 */
export function exportRunsToCSV(runs: GenerationRun[]) {
  if (runs.length === 0) return;

  const headers = [
    'Run ID',
    'Experiment Name',
    'Date',
    'Model',
    'Temperature',
    'Top-P',
    'Max Tokens',
    'Frequency Penalty',
    'Presence Penalty',
    'Seed',
    'Input Tokens',
    'Output Tokens',
    'Total Tokens',
    'Latency (ms)',
    'Cost ($)',
    'Prompt',
    'Output',
  ];

  const escapeCSV = (val: unknown) => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = runs.map((r) => [
    r.id,
    r.name || 'Experiment',
    r.createdAt,
    r.model,
    r.hyperparameters.temperature,
    r.hyperparameters.topP,
    r.hyperparameters.maxTokens,
    r.hyperparameters.frequencyPenalty ?? 0.0,
    r.hyperparameters.presencePenalty ?? 0.0,
    r.hyperparameters.seed ?? '',
    r.response.usage.inputTokens,
    r.response.usage.outputTokens,
    r.response.usage.totalTokens,
    r.response.latencyMs,
    r.response.costEstimate ?? 0.0,
    r.prompt,
    r.response.output,
  ]);

  const csvContent =
    [headers.map(escapeCSV).join(',')]
      .concat(rows.map((row) => row.map(escapeCSV).join(',')))
      .join('\n');

  downloadFile(csvContent, 'experiments_history_report.csv', 'text/csv');
}
