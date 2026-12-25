import type { Rule } from "eslint";

export interface DayjsSettings {
  importSources?: string[];
  mutable?: boolean;
  plugins?: string[];
  locales?: string[];
}

export type KindName =
  | "factory"
  | "date"
  | "duration"
  | "nativeDate"
  | "mutable"
  | "ms"
  | "seconds"
  | "number"
  | "boolean"
  | "array"
  | "null"
  | "undefined";

export type ValueKind =
  KindName | { text: string } | { plugin: string } | undefined;

export interface TypeInfo {
  isDayjs: boolean;
  isDuration: boolean;
  isNativeDate: boolean;
  isFactory: boolean;
  includesNull: boolean;
  includesUndefined: boolean;
  isDefinitelyTruthyDayjs: boolean;
}

export interface CallInfo {
  receiver?: ValueKind;
  name?: string;
}

export interface AnyNode {
  type: string;
  parent?: AnyNode;
  expression?: AnyNode;
  callee?: AnyNode;
  object?: AnyNode;
  property?: AnyNode;
  argument?: AnyNode;
  arguments?: AnyNode[];
  left?: AnyNode;
  right?: AnyNode;
  test?: AnyNode;
  update?: AnyNode;
  operator?: string;
  computed?: boolean;
  optional?: boolean;
  name?: string;
  value?: unknown;
  expressions?: AnyNode[];
  quasis?: Array<{ value: { cooked?: string | null } }>;
  id?: AnyNode;
  init?: AnyNode;
  kind?: string;
  importKind?: string;
  imported?: AnyNode;
  local?: AnyNode;
  source?: AnyNode;
  moduleReference?: AnyNode;
  typeAnnotation?: AnyNode;
  typeName?: AnyNode;
  types?: AnyNode[];
  prefix?: boolean;
  [key: string]: unknown;
}

export interface Analyzer {
  parseArgs(node: AnyNode): AnyNode[] | undefined;
  isFormat(node: AnyNode | undefined): boolean;
  member(node: AnyNode | undefined): string | undefined;
  isCondition(node: AnyNode): boolean;
  kind(node: AnyNode | undefined): ValueKind;
  kindName(node: AnyNode | undefined): KindName | undefined;
  call(node: AnyNode): CallInfo;
  outer(node: AnyNode): AnyNode;
  unwrap(node: AnyNode | undefined): AnyNode | undefined;
  text(node: AnyNode | undefined): string | undefined;
  numericValue(node: AnyNode | undefined): number | undefined;
  isFreshDayjs(node: AnyNode | undefined): boolean;
  isNativeDate(node: AnyNode | undefined): boolean;
  isDayjs(node: AnyNode | undefined): boolean;
  isDuration(node: AnyNode | undefined): boolean;
  isDefinitelyTruthyDayjs(node: AnyNode | undefined): boolean;
  getTypeInfo(node: AnyNode | undefined): TypeInfo | undefined;
  hasTypeChecker: boolean;
  hasPluginInfo: boolean;
  hasPlugin(name: string): boolean;
  configuredPlugins: Set<string> | undefined;
  filePlugins: Set<string>;
  hasLocaleInfo: boolean;
  hasLocale(name: string): boolean;
  configuredLocales: Set<string> | undefined;
  fileLocales: Set<string>;
  isDiscarded(node: AnyNode): boolean;
  isNaNNode(node: AnyNode | undefined): boolean;
  mutable: boolean;
}

export interface RuleOptions {
  schema?: Rule.RuleMetaData["schema"];
  type?: Rule.RuleMetaData["type"];
  recommended?: boolean;
}
