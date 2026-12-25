import createRule from "../analyze";
import type { AnyNode } from "../types";

const OFFSET_STRING_RE = /^([+-])(\d{2})(?::?(\d{2}))?$/;

function isValidOffsetString(offset: string): boolean {
  const match = OFFSET_STRING_RE.exec(offset);
  if (!match) return false;
  const sign = match[1] === "-" ? -1 : 1;
  const hours = Number(match[2]);
  const minutes = match[3] !== undefined ? Number(match[3]) : 0;
  if (hours > 14 || minutes > 59) return false;
  const totalMinutes = sign * (hours * 60 + minutes);
  return totalMinutes >= -720 && totalMinutes <= 840;
}

export = createRule(
  "Validate literal UTC offset strings and numbers passed to utcOffset().",
  {
    invalidString:
      "UTC offset '{{offset}}' does not match Day.js's ±HH:mm / ±HHmm / ±HH format or is out of range (-12:00 to +14:00).",
    outOfRange:
      "UTC offset {{offset}} is out of range. Day.js treats |n| <= 16 as hours (-12 to 14) and |n| > 16 as minutes (-720 to 840).",
  },
  (context, { call, text, numericValue }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const args = node.arguments ?? [];
      if (args.length === 0 || args[0]?.type === "SpreadElement") return;
      const { receiver, name } = call(node);
      if (receiver !== "date" || name !== "utcOffset") return;

      const arg = args[0];
      const str = text(arg);
      if (str !== undefined) {
        if (!isValidOffsetString(str)) {
          context.report({
            node: arg as never,
            messageId: "invalidString",
            data: { offset: str },
          });
        }
        return;
      }

      const num = numericValue(arg);
      if (num === undefined) return;
      const isHours = Math.abs(num) <= 16;
      const valid =
        Number.isFinite(num) &&
        (isHours ? num >= -12 && num <= 14 : num >= -720 && num <= 840);
      if (!valid) {
        context.report({
          node: arg as never,
          messageId: "outOfRange",
          data: { offset: String(num) },
        });
      }
    },
  }),
  { recommended: true },
);
