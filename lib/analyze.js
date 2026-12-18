"use strict";

// Resolve bindings rather than assuming that a variable named "dayjs" is the library.
const wrappers = new Set([
  "TSAsExpression",
  "TSTypeAssertion",
  "TSNonNullExpression",
  "TSSatisfiesExpression",
  "ChainExpression",
]);
function unwrap(node) {
  while (node && wrappers.has(node.type)) node = node.expression;
  return node;
}
function outer(node) {
  while (wrappers.has(node.parent?.type)) node = node.parent;
  return node;
}
function isCondition(node) {
  const expr = outer(node);
  const p = expr.parent;
  if (expr.type === "ChainExpression") return false;
  return (
    (p.test === expr &&
      [
        "IfStatement",
        "WhileStatement",
        "DoWhileStatement",
        "ForStatement",
        "ConditionalExpression",
      ].includes(p.type)) ||
    (p.type === "UnaryExpression" && p.operator === "!") ||
    (p.type === "LogicalExpression" && p.left === expr && p.operator !== "??")
  );
}
function member(node) {
  node = unwrap(node);
  if (node?.type !== "MemberExpression") return;
  return node.computed
    ? node.property.type === "Literal"
      ? node.property.value
      : undefined
    : node.property.name;
}
const transforms = new Set([
  "add",
  "subtract",
  "set",
  "startOf",
  "endOf",
  "clone",
  "utc",
  "local",
  "tz",
]);
const dual = new Set([
  "year",
  "month",
  "day",
  "date",
  "hour",
  "minute",
  "second",
  "millisecond",
  "week",
  "isoWeek",
  "isoWeekday",
  "weekday",
  "dayOfYear",
  "quarter",
  "locale",
  "utcOffset",
  "years",
  "months",
  "days",
  "dates",
  "hours",
  "minutes",
  "seconds",
  "milliseconds",
  "weeks",
  "isoWeeks",
  "quarters",
]);
const cache = new WeakMap();
function analyzer(context) {
  const source = context.sourceCode;
  if (cache.has(source)) return cache.get(source);
  const settings = context.settings.dayjs ?? {};
  const sources = new Set([
    "dayjs",
    "dayjs/esm",
    ...(settings.importSources ?? []),
  ]);
  const memo = new WeakMap();
  function variable(node) {
    for (let scope = source.getScope(node); scope; scope = scope.upper) {
      const v = scope.set.get(node.name);
      if (v) return v;
    }
  }
  function globalName(node, name) {
    return (
      node.type === "Identifier" &&
      node.name === name &&
      !variable(node)?.defs.length
    );
  }
  function imported(path) {
    if (sources.has(path)) return "factory";
    if (/^dayjs\/(?:esm\/)?plugin\/badMutable(?:\.js)?$/.test(path))
      return "mutable";
  }
  function kind(node) {
    node = unwrap(node);
    if (!node) return;
    if (memo.has(node)) return memo.get(node);
    memo.set(node, undefined); // Break cycles in invalid or self-referential declarations.
    const result = infer(node);
    memo.set(node, result);
    return result;
  }
  function infer(node) {
    if (node.type === "Identifier") {
      const v = variable(node);
      if (v?.defs.length !== 1) return;
      const def = v.defs[0],
        decl = def.node;
      if (def.type === "ImportBinding") {
        if (decl.type === "TSImportEqualsDeclaration")
          return imported(decl.moduleReference.expression?.value);
        if (decl.importKind === "type" || def.parent?.importKind === "type")
          return;
        if (decl.type === "ImportSpecifier" && decl.imported.name !== "default")
          return;
        return imported(def.parent?.source?.value);
      }
      if (
        def.type === "Variable" &&
        decl.id.type === "Identifier" &&
        def.parent.kind === "const"
      )
        return kind(decl.init);
    }
    if (node.type === "ArrayExpression") return "array";
    if (node.type === "Literal" && typeof node.value === "boolean")
      return "boolean";
    if (node.type === "Literal")
      return typeof node.value === "string"
        ? { text: node.value }
        : typeof node.value === "number"
          ? "number"
          : undefined;
    if (node.type === "TemplateLiteral" && !node.expressions.length)
      return { text: node.quasis[0].value.cooked };
    if (
      node.type === "UnaryExpression" &&
      ["+", "-"].includes(node.operator) &&
      kind(node.argument) === "number"
    )
      return "number";
    if (
      node.type === "MemberExpression" &&
      member(node) === "default" &&
      kind(node.object) === "factory"
    )
      return "factory";
    if (node.type !== "CallExpression") return;
    const c = unwrap(node.callee);
    if (globalName(c, "require") && node.arguments[0]?.type === "Literal")
      return imported(node.arguments[0].value);
    if (kind(c) === "factory") return "date";
    if (c.type !== "MemberExpression") return;
    const method = member(c);
    if (method === "now" && globalName(c.object, "Date")) return "ms";
    const receiver = kind(c.object);
    if (receiver === "factory") {
      if (["utc", "unix", "tz"].includes(method)) return "date";
      if (method === "extend") return "factory";
    }
    if (receiver === "date") {
      if (method === "unix") return "seconds";
      if (method === "valueOf") return "ms";
      if (transforms.has(method)) return "date";
      const arg = node.arguments[0];
      if (dual.has(method) && arg && arg.type !== "SpreadElement") {
        const input = kind(arg);
        // A possibly undefined setter argument can invoke a getter instead.
        if (
          input === "number" ||
          (input?.text && ["locale", "utcOffset"].includes(method))
        )
          return "date";
      }
    }
  }
  function call(node) {
    const c = unwrap(node.callee);
    if (kind(c) === "factory") return { receiver: "factory", name: "dayjs" };
    return c.type === "MemberExpression"
      ? { receiver: kind(c.object), name: member(c) }
      : {};
  }
  // Only the ordinary factory and utc() share the strict parsing overloads.
  function parseArgs(node) {
    const args = node.arguments;
    if (
      args.length < 2 ||
      args.length > 4 ||
      args.some((a) => a.type === "SpreadElement")
    )
      return;
    const { receiver, name } = call(node);
    if (receiver === "factory" && (name === "dayjs" || name === "utc"))
      return args;
  }
  function isFormat(node) {
    const value = kind(node);
    return value === "array" || typeof value?.text === "string";
  }
  const api = {
    parseArgs,
    isFormat,
    member,
    isCondition,
    kind,
    call,
    outer,
    unwrap,
    text: (node) => kind(node)?.text,
    mutable: settings.mutable === true,
  };
  cache.set(source, api);
  return api;
}
module.exports = function rule(description, messages, visitors) {
  return {
    meta: { type: "problem", docs: { description }, schema: [], messages },
    create(context) {
      return visitors(context, analyzer(context));
    },
  };
};
