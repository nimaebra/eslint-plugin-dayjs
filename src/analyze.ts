import type { Rule, Scope } from "eslint";
import type * as ts from "typescript";
import type {
  Analyzer,
  AnyNode,
  CallInfo,
  DayjsSettings,
  KindName,
  RuleOptions,
  TypeInfo,
  ValueKind,
} from "./types";

// Numeric values from typescript's TypeFlags enum so we never import typescript at runtime.
const TYPE_FLAG_ANY = 1;
const TYPE_FLAG_UNKNOWN = 2;
const TYPE_FLAG_VOID = 16384;
const TYPE_FLAG_UNDEFINED = 32768;
const TYPE_FLAG_NULL = 65536;
const TYPE_FLAG_NEVER = 131072;

const wrappers = new Set([
  "TSAsExpression",
  "TSTypeAssertion",
  "TSNonNullExpression",
  "TSSatisfiesExpression",
  "ChainExpression",
]);

function unwrap(node: AnyNode | undefined): AnyNode | undefined {
  let cur = node;
  while (cur && wrappers.has(cur.type)) cur = cur.expression;
  return cur;
}

function outer(node: AnyNode): AnyNode {
  let cur = node;
  while (cur.parent && wrappers.has(cur.parent.type)) cur = cur.parent;
  return cur;
}

function isCondition(node: AnyNode): boolean {
  const expr = outer(node);
  const p = expr.parent;
  if (!p || expr.type === "ChainExpression") return false;
  return (
    (p.test === expr &&
      (p.type === "IfStatement" ||
        p.type === "WhileStatement" ||
        p.type === "DoWhileStatement" ||
        p.type === "ForStatement" ||
        p.type === "ConditionalExpression")) ||
    (p.type === "UnaryExpression" && p.operator === "!") ||
    (p.type === "LogicalExpression" && p.left === expr && p.operator !== "??")
  );
}

function member(node: AnyNode | undefined): string | undefined {
  const unwrapped = unwrap(node);
  if (unwrapped?.type !== "MemberExpression") return undefined;
  if (unwrapped.computed) {
    return unwrapped.property?.type === "Literal" &&
      typeof unwrapped.property.value === "string"
      ? unwrapped.property.value
      : undefined;
  }
  return unwrapped.property?.name;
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

const freshTransforms = new Set([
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

const durationTransforms = new Set(["clone", "add", "subtract", "locale"]);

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

const PLUGIN_PATH_RE =
  /dayjs\/(?:esm\/)?plugin\/([a-zA-Z0-9_-]+)(?:\.d\.ts|\.js)?$/;
const LOCALE_PATH_RE =
  /dayjs\/(?:esm\/)?locale\/([a-zA-Z0-9_-]+)(?:\.d\.ts|\.js)?$/;
const DAYJS_FILE_RE = /(?:^|[/\\])dayjs(?:[/\\]|$)/;

const programPluginsCache = new WeakMap<ts.Program, Set<string>>();
const programLocalesCache = new WeakMap<ts.Program, Set<string>>();
const analyzerCache = new WeakMap<object, Analyzer>();

function getProgramPlugins(program: ts.Program): Set<string> {
  const cached = programPluginsCache.get(program);
  if (cached) return cached;
  const plugins = new Set<string>();
  for (const sf of program.getSourceFiles()) {
    const normalized = sf.fileName.replace(/\\/g, "/");
    const m = PLUGIN_PATH_RE.exec(normalized);
    if (m) plugins.add(m[1]);
  }
  programPluginsCache.set(program, plugins);
  return plugins;
}

function getProgramLocales(program: ts.Program): Set<string> {
  const cached = programLocalesCache.get(program);
  if (cached) return cached;
  const locales = new Set<string>();
  for (const sf of program.getSourceFiles()) {
    const normalized = sf.fileName.replace(/\\/g, "/");
    const m = LOCALE_PATH_RE.exec(normalized);
    if (m) locales.add(m[1].toLowerCase());
  }
  programLocalesCache.set(program, locales);
  return locales;
}

function isFromDayjsFile(symbol: ts.Symbol | undefined): boolean {
  if (!symbol) return false;
  const decls = symbol.getDeclarations();
  if (!decls || decls.length === 0) return false;
  return decls.some((d) =>
    DAYJS_FILE_RE.test(d.getSourceFile().fileName.replace(/\\/g, "/")),
  );
}

function isFromPluginFile(
  symbol: ts.Symbol | undefined,
  pluginName: string,
): boolean {
  if (!symbol) return false;
  const decls = symbol.getDeclarations();
  if (!decls || decls.length === 0) return false;
  return decls.some((d) => {
    const f = d.getSourceFile().fileName.replace(/\\/g, "/");
    return (
      f.includes(`dayjs/plugin/${pluginName}`) ||
      f.includes(`dayjs/esm/plugin/${pluginName}`)
    );
  });
}

function isNativeDateSymbol(symbol: ts.Symbol | undefined): boolean {
  if (!symbol || symbol.getName() !== "Date") return false;
  const decls = symbol.getDeclarations();
  if (!decls || decls.length === 0) return true;
  return decls.some((d) => {
    const f = d.getSourceFile().fileName.replace(/\\/g, "/");
    return f.includes("/lib.es") || f.endsWith("lib.es5.d.ts");
  });
}

function isDayjsFactoryType(type: ts.Type): boolean {
  const callSigs = type.getCallSignatures();
  if (callSigs.length === 0) return false;
  const sym = type.getSymbol() ?? type.aliasSymbol;
  if (sym?.getName() === "dayjs" && isFromDayjsFile(sym)) return true;
  // Also recognize wrapped/re-exported dayjs factory functions by their static members
  // (avoid matching Day.js methods like add/month/tz whose return type is also Dayjs).
  return Boolean(type.getProperty("extend") && type.getProperty("isDayjs"));
}

function inspectSingleType(
  type: ts.Type,
  _checker: ts.TypeChecker,
): {
  isDayjs: boolean;
  isDuration: boolean;
  isNativeDate: boolean;
  isFactory: boolean;
  isNull: boolean;
  isUndefined: boolean;
  isAnyOrUnknown: boolean;
} {
  const flags = type.flags;
  if (flags & (TYPE_FLAG_ANY | TYPE_FLAG_UNKNOWN)) {
    return {
      isDayjs: false,
      isDuration: false,
      isNativeDate: false,
      isFactory: false,
      isNull: false,
      isUndefined: false,
      isAnyOrUnknown: true,
    };
  }
  if (flags & TYPE_FLAG_NULL) {
    return {
      isDayjs: false,
      isDuration: false,
      isNativeDate: false,
      isFactory: false,
      isNull: true,
      isUndefined: false,
      isAnyOrUnknown: false,
    };
  }
  if (flags & (TYPE_FLAG_UNDEFINED | TYPE_FLAG_VOID)) {
    return {
      isDayjs: false,
      isDuration: false,
      isNativeDate: false,
      isFactory: false,
      isNull: false,
      isUndefined: true,
      isAnyOrUnknown: false,
    };
  }
  const sym = type.getSymbol() ?? type.aliasSymbol;
  const symName = sym?.getName();
  const isDayjs = symName === "Dayjs" && isFromDayjsFile(sym);
  const isDuration =
    symName === "Duration" && isFromPluginFile(sym, "duration");
  const isNativeDate = isNativeDateSymbol(sym);
  const isFactory = !isDayjs && !isDuration && isDayjsFactoryType(type);
  return {
    isDayjs,
    isDuration,
    isNativeDate,
    isFactory,
    isNull: false,
    isUndefined: false,
    isAnyOrUnknown: false,
  };
}

function inspectTsType(type: ts.Type, checker: ts.TypeChecker): TypeInfo {
  const parts = type.isUnion() ? type.types : [type];
  let isDayjs = false;
  let isDuration = false;
  let isNativeDate = false;
  let isFactory = false;
  let includesNull = false;
  let includesUndefined = false;
  let allPartsDayjs = parts.length > 0;

  for (const part of parts) {
    if (part.flags & TYPE_FLAG_NEVER) continue;
    const info = inspectSingleType(part, checker);
    if (info.isDayjs) isDayjs = true;
    else allPartsDayjs = false;
    if (info.isDuration) isDuration = true;
    if (info.isNativeDate) isNativeDate = true;
    if (info.isFactory) isFactory = true;
    if (info.isNull) includesNull = true;
    if (info.isUndefined) includesUndefined = true;
  }

  return {
    isDayjs,
    isDuration,
    isNativeDate,
    isFactory,
    includesNull,
    includesUndefined,
    isDefinitelyTruthyDayjs:
      isDayjs && allPartsDayjs && !includesNull && !includesUndefined,
  };
}

function kindFromTypeAnnotation(
  typeNode: AnyNode | undefined,
): KindName | undefined {
  if (!typeNode) return undefined;
  if (typeNode.type === "TSParenthesizedType") {
    return kindFromTypeAnnotation(typeNode.typeAnnotation);
  }
  if (typeNode.type === "TSTypeReference" && typeNode.typeName) {
    const tn = typeNode.typeName;
    const name =
      tn.type === "Identifier"
        ? tn.name
        : tn.type === "TSQualifiedName"
          ? tn.right?.name
          : undefined;
    if (name === "Dayjs") return "date";
    if (name === "Duration") return "duration";
    if (name === "Date") return "nativeDate";
  }
  return undefined;
}

function hasNullishInTypeAnnotation(typeNode: AnyNode | undefined): boolean {
  if (!typeNode) return false;
  if (
    typeNode.type === "TSNullKeyword" ||
    typeNode.type === "TSUndefinedKeyword" ||
    typeNode.type === "TSVoidKeyword"
  ) {
    return true;
  }
  if (typeNode.type === "TSParenthesizedType") {
    return hasNullishInTypeAnnotation(typeNode.typeAnnotation);
  }
  if (typeNode.type === "TSUnionType" && Array.isArray(typeNode.types)) {
    return typeNode.types.some(hasNullishInTypeAnnotation);
  }
  return false;
}

function numericValue(node: AnyNode | undefined): number | undefined {
  const n = unwrap(node);
  if (!n) return undefined;
  if (n.type === "Literal" && typeof n.value === "number") return n.value;
  if (
    n.type === "UnaryExpression" &&
    n.prefix &&
    (n.operator === "-" || n.operator === "+")
  ) {
    const inner = numericValue(n.argument);
    if (inner === undefined) return undefined;
    return n.operator === "-" ? -inner : inner;
  }
  return undefined;
}

function kindNameOf(k: ValueKind): KindName | undefined {
  return typeof k === "string" ? k : undefined;
}

function analyzer(context: Rule.RuleContext): Analyzer {
  const source = context.sourceCode;
  const cached = analyzerCache.get(source);
  if (cached) return cached;

  const settings = (context.settings?.dayjs as DayjsSettings | undefined) ?? {};
  const sources = new Set<string>([
    "dayjs",
    "dayjs/esm",
    ...(settings.importSources ?? []),
  ]);

  const services = source.parserServices as
    | {
        program?: ts.Program;
        esTreeNodeToTSNodeMap?: WeakMap<object, ts.Node>;
      }
    | undefined;
  const program = services?.program;
  const esTreeNodeToTSNodeMap = services?.esTreeNodeToTSNodeMap;
  const checker = program ? program.getTypeChecker() : undefined;
  const hasTypeChecker = Boolean(program && esTreeNodeToTSNodeMap && checker);

  const configuredPlugins = Array.isArray(settings.plugins)
    ? new Set(settings.plugins)
    : undefined;
  const programPlugins = program ? getProgramPlugins(program) : undefined;
  const filePlugins = new Set<string>();

  const hasPluginInfo = hasTypeChecker || configuredPlugins !== undefined;

  function hasPlugin(name: string): boolean {
    if (filePlugins.has(name)) return true;
    if (configuredPlugins?.has(name)) return true;
    if (programPlugins?.has(name)) return true;
    return false;
  }

  const configuredLocales = Array.isArray(settings.locales)
    ? new Set(settings.locales.map((l) => l.toLowerCase()))
    : undefined;
  const programLocales = program ? getProgramLocales(program) : undefined;
  const fileLocales = new Set<string>();

  const hasLocaleInfo = hasTypeChecker || configuredLocales !== undefined;

  function hasLocale(name: string): boolean {
    const normalized = name.toLowerCase();
    if (normalized === "en") return true;
    if (fileLocales.has(normalized)) return true;
    if (configuredLocales?.has(normalized)) return true;
    if (programLocales?.has(normalized)) return true;
    return false;
  }

  function scanFileImports(ast: AnyNode): void {
    const body = ast.body;
    if (!Array.isArray(body)) return;
    const pluginVarToName = new Map<string, string>();
    const factoryNames = new Set<string>();

    for (const stmt of body as AnyNode[]) {
      if (stmt.type === "ImportDeclaration") {
        const src = stmt.source?.value;
        if (typeof src !== "string") continue;
        if (stmt.importKind === "type") continue;
        if (sources.has(src)) {
          const specifiers = stmt.specifiers as AnyNode[] | undefined;
          for (const spec of specifiers ?? []) {
            if (
              spec.type === "ImportDefaultSpecifier" ||
              (spec.type === "ImportSpecifier" &&
                spec.imported?.name === "default")
            ) {
              if (spec.local?.name) factoryNames.add(String(spec.local.name));
            }
          }
        }
        const pm = PLUGIN_PATH_RE.exec(src);
        if (pm) {
          const pluginName = pm[1];
          const specifiers = stmt.specifiers as AnyNode[] | undefined;
          for (const spec of specifiers ?? []) {
            if (
              spec.type === "ImportDefaultSpecifier" ||
              spec.type === "ImportSpecifier" ||
              spec.type === "ImportNamespaceSpecifier"
            ) {
              if (spec.local?.name) {
                pluginVarToName.set(String(spec.local.name), pluginName);
              }
            }
          }
        }
        const lm = LOCALE_PATH_RE.exec(src);
        if (lm) {
          fileLocales.add(lm[1].toLowerCase());
        }
      } else if (stmt.type === "VariableDeclaration") {
        const decls = stmt.declarations as AnyNode[] | undefined;
        for (const decl of decls ?? []) {
          const init = unwrap(decl.init);
          if (
            decl.id?.type === "Identifier" &&
            init?.type === "CallExpression" &&
            init.callee?.type === "Identifier" &&
            init.callee.name === "require" &&
            init.arguments?.[0]?.type === "Literal" &&
            typeof init.arguments[0].value === "string"
          ) {
            const src = init.arguments[0].value;
            if (sources.has(src) && decl.id.name) {
              factoryNames.add(decl.id.name);
            }
            const pm = PLUGIN_PATH_RE.exec(src);
            if (pm && decl.id.name) {
              pluginVarToName.set(decl.id.name, pm[1]);
            }
            const lm = LOCALE_PATH_RE.exec(src);
            if (lm) {
              fileLocales.add(lm[1].toLowerCase());
            }
          }
        }
      } else if (stmt.type === "ExpressionStatement") {
        const expr = unwrap(stmt.expression);
        if (
          expr?.type === "CallExpression" &&
          expr.callee?.type === "Identifier" &&
          expr.callee.name === "require" &&
          expr.arguments?.[0]?.type === "Literal" &&
          typeof expr.arguments[0].value === "string"
        ) {
          const lm = LOCALE_PATH_RE.exec(expr.arguments[0].value);
          if (lm) {
            fileLocales.add(lm[1].toLowerCase());
          }
        }
      }
    }

    // Look for top-level dayjs.extend(...) and dayjs.locale(name, def) calls in the file body.
    for (const stmt of body as AnyNode[]) {
      if (stmt.type !== "ExpressionStatement") continue;
      const expr = unwrap(stmt.expression);
      if (
        expr?.type !== "CallExpression" ||
        expr.callee?.type !== "MemberExpression"
      )
        continue;
      const obj = unwrap(expr.callee.object);
      const method = member(expr.callee);
      if (
        method === "extend" &&
        obj?.type === "Identifier" &&
        obj.name &&
        factoryNames.has(obj.name)
      ) {
        const arg0 = unwrap(expr.arguments?.[0]);
        if (arg0?.type === "Identifier" && arg0.name) {
          const pn = pluginVarToName.get(arg0.name);
          if (pn) filePlugins.add(pn);
        } else if (
          arg0?.type === "CallExpression" &&
          arg0.callee?.type === "Identifier" &&
          arg0.callee.name === "require" &&
          arg0.arguments?.[0]?.type === "Literal" &&
          typeof arg0.arguments[0].value === "string"
        ) {
          const pm = PLUGIN_PATH_RE.exec(arg0.arguments[0].value);
          if (pm) filePlugins.add(pm[1]);
        }
      } else if (
        method === "locale" &&
        obj?.type === "Identifier" &&
        obj.name &&
        factoryNames.has(obj.name) &&
        (expr.arguments?.length ?? 0) >= 2
      ) {
        const arg0 = unwrap(expr.arguments?.[0]);
        if (arg0?.type === "Literal" && typeof arg0.value === "string") {
          fileLocales.add(arg0.value.toLowerCase());
        }
      }
    }
  }

  scanFileImports(source.ast as unknown as AnyNode);

  const memo = new WeakMap<object, ValueKind>();
  const varMemo = new WeakMap<Scope.Variable, ValueKind>();
  const resolvingVars = new Map<Scope.Variable, ValueKind>();
  const inFlight = new WeakSet<object>();
  const typeInfoMemo = new WeakMap<object, TypeInfo | undefined>();

  function getTypeInfo(node: AnyNode | undefined): TypeInfo | undefined {
    const n = unwrap(node);
    if (!n || !checker || !esTreeNodeToTSNodeMap) return undefined;
    if (typeInfoMemo.has(n)) return typeInfoMemo.get(n);
    const tsNode = esTreeNodeToTSNodeMap.get(n);
    if (!tsNode) {
      typeInfoMemo.set(n, undefined);
      return undefined;
    }
    try {
      const tsType = checker.getTypeAtLocation(tsNode);
      const info = inspectTsType(tsType, checker);
      typeInfoMemo.set(n, info);
      return info;
    } catch {
      typeInfoMemo.set(n, undefined);
      return undefined;
    }
  }

  function variable(node: AnyNode): Scope.Variable | undefined {
    if (!node.name) return undefined;
    let scope: Scope.Scope | null = source.getScope(node as never);
    while (scope) {
      const v = scope.set.get(node.name);
      if (v) return v;
      scope = scope.upper;
    }
    return undefined;
  }

  function globalName(node: AnyNode | undefined, name: string): boolean {
    if (!node || node.type !== "Identifier" || node.name !== name) return false;
    const v = variable(node);
    return !v || v.defs.length === 0;
  }

  function imported(path: unknown): ValueKind {
    if (typeof path !== "string") return undefined;
    if (sources.has(path)) return "factory";
    const m = PLUGIN_PATH_RE.exec(path);
    if (m) {
      if (m[1] === "badMutable") return "mutable";
      return { plugin: m[1] };
    }
    return undefined;
  }

  function getAnnotationKind(
    defNode: AnyNode,
    isId?: AnyNode,
  ): KindName | undefined {
    const target = isId ?? defNode;
    const typeAnn = (target?.typeAnnotation as AnyNode | undefined)
      ?.typeAnnotation as AnyNode | undefined;
    return kindFromTypeAnnotation(typeAnn);
  }

  function isAnnotatedNullish(defNode: AnyNode): boolean {
    const typeAnn = (defNode?.typeAnnotation as AnyNode | undefined)
      ?.typeAnnotation as AnyNode | undefined;
    return hasNullishInTypeAnnotation(typeAnn);
  }

  function kind(node: AnyNode | undefined): ValueKind {
    const n = unwrap(node);
    if (!n) return undefined;
    if (n.type === "Identifier" && resolvingVars.size > 0) {
      const v = variable(n);
      if (v && resolvingVars.has(v)) return resolvingVars.get(v);
    }
    if (resolvingVars.size === 0 && memo.has(n)) return memo.get(n);
    if (inFlight.has(n)) return undefined;
    inFlight.add(n);
    let result: ValueKind;
    try {
      result = infer(n);
    } finally {
      inFlight.delete(n);
    }
    if (resolvingVars.size === 0) memo.set(n, result);
    return result;
  }

  function inferFromReferences(
    v: Scope.Variable,
    declId: AnyNode,
    initKind: ValueKind,
  ): ValueKind {
    if (!initKind) return undefined;
    const initName = kindNameOf(initKind);
    if (
      initName !== "date" &&
      initName !== "duration" &&
      initName !== "nativeDate"
    ) {
      return undefined;
    }
    if (varMemo.has(v)) return varMemo.get(v);
    resolvingVars.set(v, initKind);
    let result: ValueKind = initKind;
    try {
      for (const ref of v.references) {
        if (!ref.isWrite()) continue;
        if ((ref.identifier as unknown as AnyNode) === declId) continue;
        const writeExpr = ref.writeExpr as unknown as AnyNode | undefined;
        if (!writeExpr) {
          result = undefined;
          break;
        }
        if (kindNameOf(kind(writeExpr)) !== initName) {
          result = undefined;
          break;
        }
      }
    } finally {
      resolvingVars.delete(v);
    }
    varMemo.set(v, result);
    return result;
  }

  function infer(node: AnyNode): ValueKind {
    if (node.type === "Identifier") {
      if (node.name === "undefined" && !variable(node)?.defs.length) {
        return "undefined";
      }
      const v = variable(node);
      if (v && resolvingVars.has(v)) {
        return resolvingVars.get(v);
      }
      if (v?.defs.length === 1) {
        const def = v.defs[0];
        const decl = def.node as unknown as AnyNode;
        if (def.type === "ImportBinding") {
          if (decl.type === "TSImportEqualsDeclaration") {
            return imported(decl.moduleReference?.expression?.value);
          }
          if (
            decl.importKind === "type" ||
            (def.parent as unknown as AnyNode | undefined)?.importKind ===
              "type"
          ) {
            return undefined;
          }
          if (
            decl.type === "ImportSpecifier" &&
            decl.imported?.name !== "default"
          ) {
            return undefined;
          }
          return imported(
            (def.parent as unknown as AnyNode | undefined)?.source?.value,
          );
        }
        if (def.type === "Parameter") {
          const ann = getAnnotationKind(def.name as unknown as AnyNode);
          if (ann) return ann;
        }
        if (def.type === "Variable" && decl.id?.type === "Identifier") {
          const varDecl = def.parent as unknown as AnyNode | undefined;
          if (varDecl?.kind === "const") {
            const initKind = kind(decl.init);
            if (initKind !== undefined) return initKind;
            const ann = getAnnotationKind(decl.id);
            if (ann) return ann;
          } else if (varDecl?.kind === "let") {
            const ann = getAnnotationKind(decl.id);
            if (ann) {
              const refKind = inferFromReferences(v, decl.id, ann);
              if (refKind) return refKind;
              // Even if reassigned to a nullable/unknown, TypeChecker handles it below.
              return ann;
            }
            const initKind = kind(decl.init);
            const checked = inferFromReferences(v, decl.id, initKind);
            if (checked) return checked;
          }
        }
      }

      // Fall back to TypeChecker for variables from imports, parameters, props, etc.
      if (hasTypeChecker) {
        const info = getTypeInfo(node);
        if (info?.isFactory) return "factory";
        if (info?.isDayjs && !info.includesNull && !info.includesUndefined) {
          return "date";
        }
        if (info?.isDuration && !info.includesNull && !info.includesUndefined) {
          return "duration";
        }
        if (
          info?.isNativeDate &&
          !info.includesNull &&
          !info.includesUndefined
        ) {
          return "nativeDate";
        }
      }
      return undefined;
    }

    if (node.type === "ArrayExpression") return "array";
    if (node.type === "Literal") {
      if (node.value === null) return "null";
      if (typeof node.value === "boolean") return "boolean";
      if (typeof node.value === "string") return { text: node.value };
      if (typeof node.value === "number") return "number";
      return undefined;
    }
    if (
      node.type === "TemplateLiteral" &&
      Array.isArray(node.expressions) &&
      node.expressions.length === 0 &&
      node.quasis?.[0]?.value?.cooked !== undefined &&
      node.quasis[0].value.cooked !== null
    ) {
      return { text: node.quasis[0].value.cooked };
    }
    if (node.type === "NewExpression") {
      if (globalName(unwrap(node.callee), "Date")) return "nativeDate";
    }
    if (node.type === "UnaryExpression") {
      if (node.operator === "+" && isNativeDate(node.argument)) return "ms";
      if (
        (node.operator === "+" || node.operator === "-") &&
        kind(node.argument) === "number"
      ) {
        return "number";
      }
    }
    if (
      node.type === "MemberExpression" &&
      member(node) === "default" &&
      kind(node.object) === "factory"
    ) {
      return "factory";
    }

    if (node.type === "CallExpression") {
      const c = unwrap(node.callee);
      if (
        c &&
        globalName(c, "require") &&
        node.arguments?.[0]?.type === "Literal"
      ) {
        return imported(node.arguments[0].value);
      }
      if (c && globalName(c, "Number") && isNativeDate(node.arguments?.[0])) {
        return "ms";
      }
      if (c && kind(c) === "factory") return "date";
      if (c?.type === "MemberExpression") {
        const method = member(c);
        if (method === "now" && globalName(c.object, "Date")) return "ms";
        if (method === "parse" && globalName(c.object, "Date")) return "ms";
        if (
          (method === "floor" || method === "trunc" || method === "round") &&
          globalName(c.object, "Math")
        ) {
          const arg0 = unwrap(node.arguments?.[0]);
          if (
            arg0?.type === "BinaryExpression" &&
            arg0.operator === "/" &&
            numericValue(arg0.right) === 1000 &&
            kind(arg0.left) === "ms"
          ) {
            return "seconds";
          }
        }
        const receiver = kind(c.object);
        if (receiver === "factory") {
          if (method === "utc" || method === "unix" || method === "tz") {
            return "date";
          }
          if (method === "duration") return "duration";
          if (method === "extend") {
            const pKind = kind(node.arguments?.[0]);
            if (pKind === "mutable") filePlugins.add("badMutable");
            else if (typeof pKind === "object" && "plugin" in pKind) {
              filePlugins.add(pKind.plugin);
            }
            return "factory";
          }
        }
        if (receiver === "date") {
          if (method === "unix") return "seconds";
          if (method === "valueOf") return "ms";
          if (method === "toDate") return "nativeDate";
          if (method && transforms.has(method)) return "date";
          const arg = node.arguments?.[0];
          if (
            method &&
            dual.has(method) &&
            arg &&
            arg.type !== "SpreadElement"
          ) {
            const input = kind(arg);
            // A possibly undefined setter argument can invoke a getter instead.
            if (
              input === "number" ||
              (typeof input === "object" &&
                "text" in input &&
                (method === "locale" || method === "utcOffset"))
            ) {
              return "date";
            }
          }
        }
        if (receiver === "duration") {
          if (method && durationTransforms.has(method)) return "duration";
        }
        if (receiver === "nativeDate" && method === "getTime") return "ms";
      }
    }

    // Final Layer 1 fallback for MemberExpressions, CallExpressions from helpers, JSX/React props, etc.
    if (hasTypeChecker) {
      const info = getTypeInfo(node);
      if (info?.isFactory) return "factory";
      if (info?.isDayjs && !info.includesNull && !info.includesUndefined) {
        return "date";
      }
      if (info?.isDuration && !info.includesNull && !info.includesUndefined) {
        return "duration";
      }
      if (info?.isNativeDate && !info.includesNull && !info.includesUndefined) {
        return "nativeDate";
      }
    }

    return undefined;
  }

  function isDayjs(node: AnyNode | undefined): boolean {
    const n = unwrap(node);
    if (!n) return false;
    if (kind(n) === "date") return true;
    if (hasTypeChecker) {
      const info = getTypeInfo(n);
      return Boolean(
        info?.isDayjs && !info.includesNull && !info.includesUndefined,
      );
    }
    return false;
  }

  function isDuration(node: AnyNode | undefined): boolean {
    const n = unwrap(node);
    if (!n) return false;
    if (kind(n) === "duration") return true;
    if (hasTypeChecker) {
      const info = getTypeInfo(n);
      return Boolean(
        info?.isDuration && !info.includesNull && !info.includesUndefined,
      );
    }
    return false;
  }

  function isNativeDate(node: AnyNode | undefined): boolean {
    const n = unwrap(node);
    if (!n) return false;
    if (kind(n) === "nativeDate") return true;
    if (hasTypeChecker) {
      const info = getTypeInfo(n);
      return Boolean(
        info?.isNativeDate && !info.includesNull && !info.includesUndefined,
      );
    }
    return false;
  }

  function isDefinitelyTruthyDayjs(node: AnyNode | undefined): boolean {
    const n = unwrap(node);
    if (!n) return false;
    if (hasTypeChecker) {
      const info = getTypeInfo(n);
      if (info) return info.isDefinitelyTruthyDayjs;
    }
    // Check TS AST annotation nullability before trusting syntactic kind().
    if (n.type === "Identifier") {
      const v = variable(n);
      if (v?.defs.length === 1) {
        const def = v.defs[0];
        if (def.type === "Parameter") {
          const param = def.name as unknown as AnyNode;
          if (isAnnotatedNullish(param)) return false;
        }
        if (def.type === "Variable") {
          const decl = def.node as unknown as AnyNode;
          if (decl.id && isAnnotatedNullish(decl.id)) return false;
        }
      }
    }
    return kind(n) === "date";
  }

  function isFreshDayjs(node: AnyNode | undefined): boolean {
    const n = unwrap(node);
    if (!n || n.type !== "CallExpression" || n.optional) return false;
    const { receiver, name } = call(n);
    if (
      receiver === "factory" &&
      (name === "dayjs" || name === "unix" || name === "utc" || name === "tz")
    ) {
      return true;
    }
    if (receiver === "date" && name && freshTransforms.has(name)) {
      return true;
    }
    return false;
  }

  function call(node: AnyNode): CallInfo {
    const c = unwrap(node.callee);
    if (!c) return {};
    if (kind(c) === "factory") return { receiver: "factory", name: "dayjs" };
    if (c.type === "MemberExpression") {
      return { receiver: kind(c.object), name: member(c) };
    }
    return {};
  }

  // Only the ordinary factory and utc() share the strict parsing overloads.
  function parseArgs(node: AnyNode): AnyNode[] | undefined {
    const args = node.arguments;
    if (
      !args ||
      args.length < 2 ||
      args.length > 4 ||
      args.some((a) => a.type === "SpreadElement")
    ) {
      return undefined;
    }
    const { receiver, name } = call(node);
    if (receiver === "factory" && (name === "dayjs" || name === "utc")) {
      return args;
    }
    return undefined;
  }

  function isFormat(node: AnyNode | undefined): boolean {
    const value = kind(node);
    return (
      value === "array" ||
      (typeof value === "object" && value !== null && "text" in value)
    );
  }

  function text(node: AnyNode | undefined): string | undefined {
    const k = kind(node);
    return typeof k === "object" && k !== null && "text" in k
      ? k.text
      : undefined;
  }

  function isDiscarded(node: AnyNode): boolean {
    const expr = outer(node);
    const p = expr.parent;
    if (!p) return false;
    if (p.type === "ExpressionStatement") return true;
    if (p.type === "ForStatement" && p.update === expr) return true;
    if (p.type === "UnaryExpression" && p.operator === "void") return true;
    if (p.type === "SequenceExpression") {
      const exprs = p.expressions ?? [];
      return exprs.length > 1 && exprs[exprs.length - 1] !== expr;
    }
    return false;
  }

  function isNaNNode(node: AnyNode | undefined): boolean {
    const n = unwrap(node);
    if (!n) return false;
    if (n.type === "Identifier" && globalName(n, "NaN")) return true;
    if (
      n.type === "MemberExpression" &&
      globalName(unwrap(n.object), "Number") &&
      member(n) === "NaN"
    ) {
      return true;
    }
    return false;
  }

  const api: Analyzer = {
    parseArgs,
    isFormat,
    member,
    isCondition,
    kind,
    kindName: (n) => kindNameOf(kind(n)),
    call,
    outer,
    unwrap,
    text,
    numericValue,
    isFreshDayjs,
    isNativeDate,
    isDayjs,
    isDuration,
    isDefinitelyTruthyDayjs,
    getTypeInfo,
    hasTypeChecker,
    hasPluginInfo,
    hasPlugin,
    configuredPlugins,
    filePlugins,
    hasLocaleInfo,
    hasLocale,
    configuredLocales,
    fileLocales,
    isDiscarded,
    isNaNNode,
    mutable: settings.mutable === true,
  };

  analyzerCache.set(source, api);
  return api;
}

export default function createRule(
  description: string,
  messages: Record<string, string>,
  visitors: (context: Rule.RuleContext, api: Analyzer) => Rule.RuleListener,
  options: RuleOptions = {},
): Rule.RuleModule {
  return {
    meta: {
      type: options.type ?? "problem",
      docs: {
        description,
        ...(options.recommended !== undefined
          ? { recommended: options.recommended }
          : {}),
      },
      schema: options.schema ?? [],
      messages,
    },
    create(context: Rule.RuleContext): Rule.RuleListener {
      return visitors(context, analyzer(context));
    },
  };
}
