import createRule from "../analyze";
import type { AnyNode } from "../types";
import { normalize, units } from "../units";

const [, diffUnits] = units.get("diff")!;

export = createRule(
  "Catch a diff unit passed in place of the comparison date.",
  {
    missing:
      "diff() treats '{{unit}}' as the comparison date. Supply the date first and the unit second.",
  },
  (context, { call, text }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const args = node.arguments ?? [];
      if (args.length !== 1) return;
      const { receiver, name } = call(node);
      if (receiver !== "date" || name !== "diff") return;
      const arg = args[0];
      const unit = text(arg);
      if (unit && diffUnits.has(normalize(unit))) {
        context.report({
          node: arg as never,
          messageId: "missing",
          data: { unit },
        });
      }
    },
  }),
  { recommended: true },
);
