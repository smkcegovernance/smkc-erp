export interface BudgetHead {
  acSubhead: string
  acSubheadName: string
}

export function getFinYears(): string[] {
  const now = new Date()
  const fyStart = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1
  return [0, 1, 2].map((i) => {
    const y = fyStart - i
    return `${y}-${y + 1}`
  })
}

export function fmtAmount(n: number): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n || 0)
}
