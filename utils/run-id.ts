export function createRunId(workerIndex = 0): string {
  return `${new Date().toISOString().replace(/\D/g, '')}-${workerIndex}`;
}
