import type { DiceTask } from "./data"

export type FilterVariant = "text" | "number" | "date" | "select" | "boolean"
export type JoinOperator = "and" | "or"

export type FilterOperator =
  | "iLike"
  | "notILike"
  | "eq"
  | "ne"
  | "inArray"
  | "notInArray"
  | "lt"
  | "lte"
  | "gt"
  | "gte"
  | "isBetween"
  | "isEmpty"
  | "isNotEmpty"

export interface AdvancedFilterRule {
  filterId: string
  id: keyof DiceTask
  variant: FilterVariant
  operator: FilterOperator
  value: string | string[]
}

export interface FilterFieldMeta {
  id: keyof DiceTask
  label: string
  variant: FilterVariant
  unit?: string
  options?: { label: string; value: string }[]
}

export const OPERATORS_BY_VARIANT: Record<
  FilterVariant,
  { label: string; value: FilterOperator }[]
> = {
  text: [
    { label: "Contains", value: "iLike" },
    { label: "Does not contain", value: "notILike" },
    { label: "Is", value: "eq" },
    { label: "Is not", value: "ne" },
    { label: "Is empty", value: "isEmpty" },
    { label: "Is not empty", value: "isNotEmpty" },
  ],
  number: [
    { label: "Is", value: "eq" },
    { label: "Is not", value: "ne" },
    { label: "Is less than", value: "lt" },
    { label: "Is less or equal", value: "lte" },
    { label: "Is greater than", value: "gt" },
    { label: "Is greater or equal", value: "gte" },
    { label: "Is between", value: "isBetween" },
  ],
  date: [
    { label: "Is", value: "eq" },
    { label: "Is before", value: "lt" },
    { label: "Is after", value: "gt" },
    { label: "Is between", value: "isBetween" },
  ],
  select: [
    { label: "Has any of", value: "inArray" },
    { label: "Has none of", value: "notInArray" },
    { label: "Is", value: "eq" },
    { label: "Is not", value: "ne" },
  ],
  boolean: [
    { label: "Is", value: "eq" },
    { label: "Is not", value: "ne" },
  ],
}

export function getDefaultOperator(variant: FilterVariant): FilterOperator {
  return OPERATORS_BY_VARIANT[variant][0].value
}

export function isValuelessOperator(op: FilterOperator) {
  return op === "isEmpty" || op === "isNotEmpty"
}

export function isRuleActive(rule: AdvancedFilterRule): boolean {
  if (isValuelessOperator(rule.operator)) return true
  if (Array.isArray(rule.value)) {
    return rule.value.some((v) => v.trim() !== "")
  }
  return rule.value.trim() !== ""
}

export function matchesRule(row: DiceTask, rule: AdvancedFilterRule): boolean {
  if (!isRuleActive(rule)) return true
  const raw = row[rule.id]
  const strVal = raw == null ? "" : String(raw)
  const { operator, variant, value } = rule

  switch (operator) {
    case "iLike":
      return typeof value === "string"
        ? strVal.toLowerCase().includes(value.toLowerCase())
        : true
    case "notILike":
      return typeof value === "string"
        ? !strVal.toLowerCase().includes(value.toLowerCase())
        : true
    case "eq":
      if (variant === "number") return Number(raw) === Number(value)
      return strVal === String(value)
    case "ne":
      if (variant === "number") return Number(raw) !== Number(value)
      return strVal !== String(value)
    case "inArray": {
      const arr = Array.isArray(value) ? value : [value]
      return arr.length === 0 || arr.includes(strVal)
    }
    case "notInArray": {
      const arr = Array.isArray(value) ? value : [value]
      return arr.length === 0 || !arr.includes(strVal)
    }
    case "lt":
      return variant === "number"
        ? Number(raw) < Number(value)
        : strVal < String(value)
    case "lte":
      return variant === "number"
        ? Number(raw) <= Number(value)
        : strVal <= String(value)
    case "gt":
      return variant === "number"
        ? Number(raw) > Number(value)
        : strVal > String(value)
    case "gte":
      return variant === "number"
        ? Number(raw) >= Number(value)
        : strVal >= String(value)
    case "isBetween": {
      const [start = "", end = ""] = Array.isArray(value) ? value : [value, ""]
      if (variant === "number") {
        const n = Number(raw)
        if (start !== "" && n < Number(start)) return false
        if (end !== "" && n > Number(end)) return false
        return true
      }
      if (start !== "" && strVal < start) return false
      if (end !== "" && strVal > end) return false
      return true
    }
    case "isEmpty":
      return strVal.trim() === ""
    case "isNotEmpty":
      return strVal.trim() !== ""
    default:
      return true
  }
}

export function applyAdvancedFilters(
  rows: DiceTask[],
  rules: AdvancedFilterRule[],
  joinOperator: JoinOperator
): DiceTask[] {
  const active = rules.filter(isRuleActive)
  if (active.length === 0) return rows
  return rows.filter((row) =>
    joinOperator === "and"
      ? active.every((r) => matchesRule(row, r))
      : active.some((r) => matchesRule(row, r))
  )
}
