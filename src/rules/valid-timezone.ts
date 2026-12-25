import createRule from "../analyze";
import type { AnyNode } from "../types";

interface Options {
  disallowLegacyAliases?: boolean;
}

const tzValidityCache = new Map<string, boolean>();
let canonicalZones: Set<string> | undefined;

function isValidTimeZone(zone: string): boolean {
  if (!zone) return false;
  const cached = tzValidityCache.get(zone);
  if (cached !== undefined) return cached;
  let valid: boolean;
  try {
    new Intl.DateTimeFormat(undefined, { timeZone: zone });
    valid = true;
  } catch {
    valid = false;
  }
  tzValidityCache.set(zone, valid);
  return valid;
}

function getCanonicalZones(): Set<string> | undefined {
  if (canonicalZones !== undefined) return canonicalZones;
  const intlWithSupported = Intl as typeof Intl & {
    supportedValuesOf?: (key: string) => string[];
  };
  if (typeof intlWithSupported.supportedValuesOf !== "function") {
    return undefined;
  }
  try {
    const zones = new Set(intlWithSupported.supportedValuesOf("timeZone"));
    zones.add("UTC");
    canonicalZones = zones;
    return zones;
  } catch {
    return undefined;
  }
}

export = createRule(
  "Validate literal IANA timezone identifiers passed to Day.js timezone methods.",
  {
    invalidTimezone:
      "'{{zone}}' is not a valid IANA timezone identifier and will throw a RangeError at runtime.",
    legacyTimezone:
      "'{{zone}}' is a legacy timezone alias. Prefer a canonical IANA timezone name.",
  },
  (context, { call, kind, member, text, unwrap }) => {
    const options = (context.options[0] as Options | undefined) ?? {};
    const disallowLegacyAliases = options.disallowLegacyAliases === true;

    function checkZoneNode(zoneNode: AnyNode | undefined): void {
      if (!zoneNode || zoneNode.type === "SpreadElement") return;
      const zone = text(zoneNode);
      if (zone === undefined) return;
      if (!isValidTimeZone(zone)) {
        context.report({
          node: zoneNode as never,
          messageId: "invalidTimezone",
          data: { zone },
        });
        return;
      }
      if (disallowLegacyAliases) {
        const canonical = getCanonicalZones();
        if (canonical && !canonical.has(zone)) {
          context.report({
            node: zoneNode as never,
            messageId: "legacyTimezone",
            data: { zone },
          });
        }
      }
    }

    return {
      CallExpression(rawNode) {
        const node = rawNode as unknown as AnyNode;
        const args = node.arguments ?? [];
        const { receiver, name } = call(node);

        if (receiver === "factory" && name === "tz") {
          if (args.length === 2 && args[0]?.type !== "SpreadElement") {
            checkZoneNode(args[1]);
          } else if (
            args.length === 3 &&
            args[0]?.type !== "SpreadElement" &&
            args[1]?.type !== "SpreadElement"
          ) {
            checkZoneNode(args[2]);
          }
          return;
        }

        if (receiver === "date" && name === "tz" && args.length >= 1) {
          checkZoneNode(args[0]);
          return;
        }

        const callee = unwrap(node.callee);
        if (
          callee?.type === "MemberExpression" &&
          member(callee) === "setDefault" &&
          args.length >= 1
        ) {
          const obj = unwrap(callee.object);
          if (
            obj?.type === "MemberExpression" &&
            kind(obj.object) === "factory" &&
            member(obj) === "tz"
          ) {
            checkZoneNode(args[0]);
          }
        }
      },
    };
  },
  {
    schema: [
      {
        type: "object",
        properties: {
          disallowLegacyAliases: { type: "boolean" },
        },
        additionalProperties: false,
      },
    ],
    recommended: true,
  },
);
