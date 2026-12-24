import createRule from "../analyze";
import type { AnyNode } from "../types";

export = createRule(
  "Require Day.js plugin dependencies such as utc before timezone.",
  {
    missingUtcForTimezone:
      "The 'timezone' plugin depends on 'utc'. Extend dayjs with 'dayjs/plugin/utc' before using timezone.",
  },
  (context, { call, kind, configuredPlugins, hasPlugin }) => {
    const tzExtendNodes: AnyNode[] = [];
    const tzCallNodes: AnyNode[] = [];
    let extendedUtc = false;
    let extendedTimezone = false;

    return {
      CallExpression(rawNode) {
        const node = rawNode as unknown as AnyNode;
        const { receiver, name } = call(node);
        if (receiver === "factory" && name === "extend") {
          const p = kind(node.arguments?.[0]);
          if (typeof p === "object" && "plugin" in p) {
            if (p.plugin === "utc") extendedUtc = true;
            if (p.plugin === "timezone") {
              extendedTimezone = true;
              tzExtendNodes.push(node);
            }
          }
        } else if (receiver === "factory" && name === "tz") {
          tzCallNodes.push(node);
        }
      },
      "Program:exit"() {
        const configuredMissingUtc =
          configuredPlugins?.has("timezone") && !configuredPlugins.has("utc");
        const fileMissingUtc =
          extendedTimezone && !extendedUtc && !hasPlugin("utc");

        if (fileMissingUtc) {
          for (const node of tzExtendNodes) {
            context.report({
              node: node as never,
              messageId: "missingUtcForTimezone",
            });
          }
        } else if (configuredMissingUtc) {
          const targets =
            tzExtendNodes.length > 0 ? tzExtendNodes : tzCallNodes.slice(0, 1);
          for (const node of targets) {
            context.report({
              node: node as never,
              messageId: "missingUtcForTimezone",
            });
          }
        }
      },
    };
  },
  { recommended: true },
);
