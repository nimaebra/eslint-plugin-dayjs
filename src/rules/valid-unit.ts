import createRule from "../analyze";
import type { AnyNode } from "../types";
import {
  brackets,
  durationMethods,
  durationUnitSet,
  normalize,
  pluginRequiredForUnit,
  units,
} from "../units";

export = createRule(
  "Validate literal units against each Day.js and Duration method.",
  {
    invalid: "'{{unit}}' is not a supported unit for {{name}}().",
    date: "'{{unit}}' in {{name}}() falls back to milliseconds or NaN. Did you mean 'day'?",
    missingPlugin:
      "'{{unit}}' in {{name}}() requires the '{{plugin}}' plugin to be registered.",
  },
  (context, { call, text, hasPluginInfo, hasPlugin }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const args = node.arguments ?? [];
      const { receiver, name } = call(node);
      if (!name) return;

      // dayjs.duration(value, unit)
      if (receiver === "factory" && name === "duration") {
        if (args.length < 2 || args[0]?.type === "SpreadElement") return;
        const arg = args[1];
        const unit = text(arg);
        if (unit === undefined) return;
        const normalized = normalize(unit);
        if (!durationUnitSet.has(normalized)) {
          context.report({
            node: arg as never,
            messageId: normalized === "date" ? "date" : "invalid",
            data: { unit, name: "dayjs.duration" },
          });
        }
        return;
      }

      // Duration instance methods: as(unit), get(unit), add(n, unit), subtract(n, unit)
      if (receiver === "duration" && durationMethods.has(name)) {
        const index = durationMethods.get(name)!;
        if (args.slice(0, index).some((a) => a.type === "SpreadElement"))
          return;
        const arg = args[index];
        const unit = text(arg);
        if (unit === undefined) return;
        const normalized = normalize(unit);
        if (!durationUnitSet.has(normalized)) {
          context.report({
            node: arg as never,
            messageId: normalized === "date" ? "date" : "invalid",
            data: { unit, name },
          });
        }
        return;
      }

      // Day.js instance methods
      if (receiver !== "date" || !units.has(name)) return;
      const [index, allowed] = units.get(name)!;
      if (args.slice(0, index).some((a) => a.type === "SpreadElement")) return;
      const arg = args[index];
      const unit = text(arg);
      if (unit === undefined) return;
      if (name === "isBetween" && brackets.has(unit)) return;
      const normalized = normalize(unit);
      if (!allowed.has(normalized)) {
        context.report({
          node: arg as never,
          messageId: normalized === "date" ? "date" : "invalid",
          data: { unit, name },
        });
        return;
      }
      if (hasPluginInfo) {
        const required = pluginRequiredForUnit(name, normalized);
        if (required && !hasPlugin(required)) {
          context.report({
            node: arg as never,
            messageId: "missingPlugin",
            data: { unit, name, plugin: required },
          });
        }
      }
    },
  }),
  { recommended: true },
);
