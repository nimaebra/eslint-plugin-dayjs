import createRule from "../analyze";
import type { AnyNode } from "../types";
import { normalize, units } from "../units";

export = createRule(
  "Detect reversed amount and unit arguments.",
  {
    reversed: "{{name}}() expects {{order}}.",
  },
  (context, { call, kind, text }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const args = node.arguments ?? [];
      const { receiver, name } = call(node);
      if (
        receiver !== "date" ||
        !name ||
        (name !== "add" && name !== "subtract" && name !== "set") ||
        args.length !== 2
      ) {
        return;
      }
      const [index, allowed] = units.get(name)!;
      const unit = text(args[1 - index]);
      if (
        unit &&
        allowed.has(normalize(unit)) &&
        kind(args[index]) === "number"
      ) {
        context.report({
          node: node as never,
          messageId: "reversed",
          data: {
            name,
            order: index ? "amount first, then unit" : "unit first, then value",
          },
        });
      }
    },
  }),
  { recommended: false },
);
