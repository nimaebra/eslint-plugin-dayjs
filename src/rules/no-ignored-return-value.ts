import createRule from "../analyze";
import type { AnyNode } from "../types";

const durationImmutableMethods = new Set([
  "add",
  "subtract",
  "clone",
  "locale",
]);

export = createRule(
  "Capture the result of immutable Day.js and Duration transformations.",
  {
    ignored:
      "{{name}}() returns a new {{kind}} instance. Store, return or use the result.",
  },
  (context, { call, kind, isDiscarded, mutable }) => {
    let isMutable = mutable;
    const discarded: Array<{
      node: AnyNode;
      messageId: string;
      data: { name: string; kind: string };
      isDuration: boolean;
    }> = [];

    return {
      CallExpression(rawNode) {
        const node = rawNode as unknown as AnyNode;
        const { receiver, name } = call(node);
        if (
          receiver === "factory" &&
          name === "extend" &&
          kind(node.arguments?.[0]) === "mutable"
        ) {
          isMutable = true;
        }
        if (!name || !isDiscarded(node)) return;
        if (receiver === "date" && kind(node) === "date") {
          discarded.push({
            node,
            messageId: "ignored",
            data: { name, kind: "Day.js" },
            isDuration: false,
          });
        } else if (
          receiver === "duration" &&
          durationImmutableMethods.has(name) &&
          kind(node) === "duration"
        ) {
          discarded.push({
            node,
            messageId: "ignored",
            data: { name, kind: "Duration" },
            isDuration: true,
          });
        }
      },
      "Program:exit"() {
        for (const report of discarded) {
          if (!report.isDuration && isMutable) continue;
          context.report({
            node: report.node as never,
            messageId: report.messageId,
            data: report.data,
          });
        }
      },
    };
  },
  { recommended: true },
);
