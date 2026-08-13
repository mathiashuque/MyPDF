export function toPdfFileName(originalName: string): string {
  const dot = originalName.lastIndexOf(".")
  const base = dot > 0 ? originalName.slice(0, dot) : originalName
  return `${base}.pdf`
}
