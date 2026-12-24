import createRule from "../analyze";
import type { AnyNode } from "../types";

const equivalents = new Map<string, string>(
  Object.entries({
    getTime: "valueOf()",
    getFullYear: "year()",
    getMonth: "month()",
    getDate: "date()",
    getDay: "day()",
    getHours: "hour()",
    getMinutes: "minute()",
    getSeconds: "second()",
    getMilliseconds: "millisecond()",
  }),
);

// Shared methods like toISOString and valueOf are valid on both types.
const nativeOnly =
  /^(?:(?:get|set)(?:UTC)?(?:FullYear|Month|Date|Hours|Minutes|Seconds|Milliseconds)|get(?:UTCDay|TimezoneOffset|Year)|set(?:Time|Year)|to(?:UTC|GMT|Date|Time|LocaleDate|LocaleTime)String)$/;

export = createRule(
  "Detect calls to native Date methods on Day.js instances.",
  {
    getter: "Day.js has no {{name}}(). Use {{replacement}} on this instance.",
    native:
      "{{name}}() is a native Date method. Use a Day.js equivalent or keep the Date returned by toDate().",
  },
  (context, { call, unwrap }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const { receiver, name } = call(node);
      if (receiver !== "date" || node.optional || typeof name !== "string") {
        return;
      }
      const replacement = equivalents.get(name);
      if (replacement || nativeOnly.test(name)) {
        const callee = unwrap(node.callee);
        context.report({
          node: (callee?.property ?? node) as never,
          messageId: replacement ? "getter" : "native",
          data: { name, replacement: replacement ?? "" },
        });
      }
    },
  }),
  { recommended: false },
);
