import createRule from "../analyze";
import type { AnyNode } from "../types";

const numericEpochString = /^(?:\d{10}|\d{13})$/;

export = createRule(
  "Catch ambiguous numeric year, numeric string timestamp, empty string, NaN, and literal null inputs to Day.js.",
  {
    yearNumber:
      "Passing year {{value}} as a number is parsed as milliseconds since 1970. Pass '{{value}}' as a string.",
    numericString:
      "Numeric timestamp '{{value}}' passed as a string will not parse as a Unix timestamp. Pass a number to dayjs() or dayjs.unix().",
    emptyString: "Passing an empty string always produces an Invalid Date.",
    nullInput:
      "Passing null always produces an Invalid Date. Call dayjs() for the current time or guard nullable inputs.",
    nanInput: "Passing NaN always produces an Invalid Date.",
  },
  (context, { call, text, numericValue, unwrap, isNaNNode }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const { receiver, name } = call(node);
      if (receiver !== "factory") return;
      if (name !== "dayjs" && name !== "utc" && name !== "tz") return;
      const args = node.arguments ?? [];
      if (args.length === 0 || args[0].type === "SpreadElement") return;
      const arg = args[0];
      const n = unwrap(arg);
      if (n?.type === "Literal" && n.value === null) {
        context.report({ node: arg as never, messageId: "nullInput" });
        return;
      }
      if (isNaNNode(arg)) {
        context.report({ node: arg as never, messageId: "nanInput" });
        return;
      }
      const str = text(arg);
      if (str !== undefined) {
        if (str === "") {
          context.report({ node: arg as never, messageId: "emptyString" });
        } else if (numericEpochString.test(str)) {
          context.report({
            node: arg as never,
            messageId: "numericString",
            data: { value: str },
          });
        }
        return;
      }
      const num = numericValue(arg);
      if (
        num !== undefined &&
        Number.isInteger(num) &&
        num >= 1000 &&
        num <= 2999
      ) {
        context.report({
          node: arg as never,
          messageId: "yearNumber",
          data: { value: String(num) },
        });
      }
    },
  }),
  { recommended: true },
);
