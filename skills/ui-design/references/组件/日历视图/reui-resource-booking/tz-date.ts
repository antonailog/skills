/**
 * Lightweight shim for @date-fns/tz's TZDate (not installed in package.json).
 * Extends Date so all date-fns operations work natively in the local timezone
 * while preserving the constructor signatures and `timeZone` field used by ReUI.
 */
export class TZDate extends Date {
  readonly timeZone?: string;

  constructor(value?: number | string | Date, timeZone?: string);
  constructor(
    year: number,
    month: number,
    day?: number,
    hours?: number,
    minutes?: number,
    seconds?: number,
    msOrTz?: number | string,
    timeZone?: string,
  );
  constructor(...args: unknown[]) {
    if (args.length === 0) {
      super();
      return;
    }
    if (args.length <= 2) {
      const [val, tz] = args as [number | string | Date, string | undefined];
      super(val instanceof Date ? val.getTime() : val);
      this.timeZone = tz;
      return;
    }
    const [y, m, d = 1, hh = 0, mm = 0, ss = 0, seventh, eighth] = args as [
      number,
      number,
      number?,
      number?,
      number?,
      number?,
      (number | string)?,
      string?,
    ];
    if (typeof seventh === "string") {
      super(y, m, d, hh, mm, ss, 0);
      this.timeZone = seventh;
    } else {
      super(y, m, d, hh, mm, ss, seventh ?? 0);
      this.timeZone = eighth;
    }
  }
}
