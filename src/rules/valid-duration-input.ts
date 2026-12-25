import createRule from "../analyze";
import type { AnyNode } from "../types";
import { durationUnitSet, normalize } from "../units";

// Exact Day.js ISO 8601 duration parser regex from dayjs/plugin/duration.
const ISO_DURATION_RE =
  /^(-|\+)?P(?:([-+]?[0-9,.]*)Y)?(?:([-+]?[0-9,.]*)M)?(?:([-+]?[0-9,.]*)W)?(?:([-+]?[0-9,.]*)D)?(?:T(?:([-+]?[0-9,.]*)H)?(?:([-+]?[0-9,.]*)M)?(?:([-+]?[0-9,.]*)S)?)?$/;

function isValidIsoDuration(value: string): boolean {
  return ISO_DURATION_RE.test(value) && /\d/.test(value);
}

function getPropertyKeyName(prop: AnyNode): string | undefined {
  const key = prop.key as AnyNode | undefined;
  if (!key) return undefined;
  if (!prop.computed && key.type === "Identifier" && key.name) {
    return key.name;
  }
  if (key.type === "Literal" && typeof key.value === "string") {
    return key.value;
  }
  return undefined;
}

export = createRule(
  "Validate Day.js Duration string and object inputs and disallow passing Duration to dayjs().",
  {
    invalidIsoDuration:
      "'{{value}}' is not a valid ISO 8601 duration string for Day.js (e.g. 'P1D', 'PT1H30M') and evaluates to NaN.",
    invalidUnitKey:
      "'{{key}}' is not a supported unit key for Day.js Duration objects and evaluates to NaN.",
    durationAsDate:
      "Passing a Duration object to {{name}}() coerces it to milliseconds since 1970 instead of a calendar date.",
  },
  (context, { call, text, unwrap, isDuration }) => {
    function checkDurationArg(argNode: AnyNode): void {
      const n = unwrap(argNode);
      if (!n) return;

      const str = text(n);
      if (str !== undefined) {
        if (!isValidIsoDuration(str)) {
          context.report({
            node: n as never,
            messageId: "invalidIsoDuration",
            data: { value: str },
          });
        }
        return;
      }

      if (n.type === "ObjectExpression") {
        const props = (n.properties ?? []) as AnyNode[];
        for (const prop of props) {
          if (prop.type !== "Property") continue;
          const keyName = getPropertyKeyName(prop);
          if (keyName === undefined) continue;
          if (!durationUnitSet.has(normalize(keyName))) {
            context.report({
              node: (prop.key ?? prop) as never,
              messageId: "invalidUnitKey",
              data: { key: keyName },
            });
          }
        }
      }
    }

    return {
      CallExpression(rawNode) {
        const node = rawNode as unknown as AnyNode;
        const args = node.arguments ?? [];
        if (args.length === 0 || args[0]?.type === "SpreadElement") return;
        const { receiver, name } = call(node);

        if (
          receiver === "factory" &&
          (name === "dayjs" || name === "utc" || name === "tz")
        ) {
          if (isDuration(args[0])) {
            context.report({
              node: args[0] as never,
              messageId: "durationAsDate",
              data: { name: name === "dayjs" ? "dayjs" : `dayjs.${name}` },
            });
          }
          return;
        }

        if (
          receiver === "factory" &&
          name === "duration" &&
          args.length === 1
        ) {
          checkDurationArg(args[0]);
          return;
        }

        if (
          receiver === "duration" &&
          (name === "add" || name === "subtract") &&
          args.length === 1
        ) {
          checkDurationArg(args[0]);
        }
      },
    };
  },
  { recommended: true },
);
