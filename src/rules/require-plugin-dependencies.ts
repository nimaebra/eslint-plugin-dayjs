import createRule from "../analyze";
import type { AnyNode } from "../types";

const PLUGIN_DEPENDENCIES: Record<string, { dep: string; messageId: string }> =
  {
    timezone: { dep: "utc", messageId: "missingUtcForTimezone" },
    weekYear: { dep: "weekOfYear", messageId: "missingPluginDependency" },
    isoWeeksInYear: {
      dep: "isLeapYear",
      messageId: "missingPluginDependency",
    },
  };

export = createRule(
  "Require Day.js plugin dependencies such as utc before timezone, weekOfYear before weekYear, isLeapYear before isoWeeksInYear, and relativeTime for duration.humanize().",
  {
    missingUtcForTimezone:
      "The 'timezone' plugin depends on 'utc'. Extend dayjs with 'dayjs/plugin/utc' before using timezone.",
    missingPluginDependency:
      "Using '{{plugin}}' requires the '{{dependency}}' plugin to be registered, or Day.js will throw a TypeError at runtime.",
  },
  (context, { call, kind, configuredPlugins, hasPlugin, hasPluginInfo }) => {
    const extendNodes = new Map<string, AnyNode[]>();
    const tzCallNodes: AnyNode[] = [];
    const humanizeNodes: AnyNode[] = [];
    const extended = new Set<string>();

    return {
      CallExpression(rawNode) {
        const node = rawNode as unknown as AnyNode;
        const { receiver, name } = call(node);
        if (receiver === "factory" && name === "extend") {
          const p = kind(node.arguments?.[0]);
          if (typeof p === "object" && "plugin" in p) {
            extended.add(p.plugin);
            if (p.plugin in PLUGIN_DEPENDENCIES) {
              const list = extendNodes.get(p.plugin) ?? [];
              list.push(node);
              extendNodes.set(p.plugin, list);
            }
          }
        } else if (receiver === "factory" && name === "tz") {
          tzCallNodes.push(node);
        } else if (receiver === "duration" && name === "humanize") {
          humanizeNodes.push(node);
        }
      },
      "Program:exit"() {
        for (const [pluginName, { dep, messageId }] of Object.entries(
          PLUGIN_DEPENDENCIES,
        )) {
          const fileMissing =
            extended.has(pluginName) && !extended.has(dep) && !hasPlugin(dep);
          const configuredMissing =
            configuredPlugins?.has(pluginName) && !configuredPlugins.has(dep);

          if (fileMissing) {
            for (const node of extendNodes.get(pluginName) ?? []) {
              context.report({
                node: node as never,
                messageId,
                data: { plugin: pluginName, dependency: dep },
              });
            }
          } else if (configuredMissing) {
            const list = extendNodes.get(pluginName) ?? [];
            const targets =
              list.length > 0
                ? list
                : pluginName === "timezone"
                  ? tzCallNodes.slice(0, 1)
                  : [];
            for (const node of targets) {
              context.report({
                node: node as never,
                messageId,
                data: { plugin: pluginName, dependency: dep },
              });
            }
          }
        }

        if (
          humanizeNodes.length > 0 &&
          (hasPluginInfo || extended.has("duration")) &&
          !extended.has("relativeTime") &&
          !hasPlugin("relativeTime")
        ) {
          for (const node of humanizeNodes) {
            context.report({
              node: node as never,
              messageId: "missingPluginDependency",
              data: {
                plugin: "duration.humanize()",
                dependency: "relativeTime",
              },
            });
          }
        }
      },
    };
  },
  { recommended: true },
);
