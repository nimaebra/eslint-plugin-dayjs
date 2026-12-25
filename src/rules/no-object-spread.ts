import createRule from "../analyze";
import type { AnyNode } from "../types";

export = createRule(
  "Disallow spreading or Object.assign() copying of Day.js and Duration instances.",
  {
    objectSpread:
      "Spreading a {{kind}} instance strips its prototype methods and copies internal '$' properties. Use .clone() instead.",
    objectAssign:
      "Using Object.assign() with a {{kind}} instance strips prototype methods or mutates internal '$' properties. Use .clone() instead.",
  },
  (context, { isDayjs, isDuration, member, unwrap }) => {
    function getKindLabel(node: AnyNode | undefined): string | undefined {
      if (isDayjs(node)) return "Day.js";
      if (isDuration(node)) return "Duration";
      return undefined;
    }

    return {
      ObjectExpression(rawNode) {
        const node = rawNode as unknown as AnyNode;
        const props = (node.properties ?? []) as AnyNode[];
        for (const prop of props) {
          if (prop.type !== "SpreadElement") continue;
          const label = getKindLabel(prop.argument);
          if (label) {
            context.report({
              node: prop as never,
              messageId: "objectSpread",
              data: { kind: label },
            });
          }
        }
      },
      CallExpression(rawNode) {
        const node = rawNode as unknown as AnyNode;
        const callee = unwrap(node.callee);
        if (callee?.type !== "MemberExpression") return;
        const obj = unwrap(callee.object);
        if (
          obj?.type !== "Identifier" ||
          obj.name !== "Object" ||
          member(callee) !== "assign"
        ) {
          return;
        }
        const scope = context.sourceCode.getScope(obj as never);
        let cur: typeof scope | null = scope;
        while (cur) {
          const v = cur.set.get("Object");
          if (v && v.defs.length > 0) return;
          cur = cur.upper;
        }
        for (const arg of node.arguments ?? []) {
          if (arg.type === "SpreadElement") continue;
          const label = getKindLabel(arg);
          if (label) {
            context.report({
              node: arg as never,
              messageId: "objectAssign",
              data: { kind: label },
            });
          }
        }
      },
    };
  },
  { recommended: true },
);
