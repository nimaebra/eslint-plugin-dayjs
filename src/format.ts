export type FormatMessageId =
  | "lowercaseYear"
  | "singleUppercaseYear"
  | "weekdayAsDate"
  | "minuteAsMonth"
  | "monthAsMinute"
  | "uppercaseSeconds"
  | "lowercaseMilliseconds"
  | "twelveHourNoMeridiem"
  | "unescapedText"
  | "missingPluginToken";

export interface FormatDiagnostic {
  messageId: FormatMessageId;
  token: string;
  suggestion?: string;
  plugin?: string;
}

export interface FormatAnalyzeOptions {
  hasAdvancedFormat?: boolean;
  hasLocalizedFormat?: boolean;
  knownPlugins: boolean;
}

const CORE_TOKENS = [
  "YYYY",
  "YY",
  "MMMM",
  "MMM",
  "MM",
  "M",
  "DD",
  "D",
  "dddd",
  "ddd",
  "dd",
  "d",
  "HH",
  "H",
  "hh",
  "h",
  "mm",
  "m",
  "ss",
  "s",
  "SSS",
  "A",
  "a",
  "ZZ",
  "Z",
];

const ADVANCED_FORMAT_TOKENS = [
  "Do",
  "GGGG",
  "gggg",
  "WW",
  "W",
  "ww",
  "w",
  "kk",
  "k",
  "Q",
  "X",
  "x",
  "zzz",
  "z",
];

const LOCALIZED_FORMAT_TOKENS = [
  "LLLL",
  "LLL",
  "LL",
  "L",
  "llll",
  "lll",
  "ll",
  "l",
  "LTS",
  "LT",
];

const ALL_KNOWN_TOKENS = new Set<string>([
  ...CORE_TOKENS,
  ...ADVANCED_FORMAT_TOKENS,
  ...LOCALIZED_FORMAT_TOKENS,
]);

const ADVANCED_TOKEN_SET = new Set<string>(ADVANCED_FORMAT_TOKENS);
const LOCALIZED_TOKEN_SET = new Set<string>(LOCALIZED_FORMAT_TOKENS);

// Letters that Day.js treats as active format tokens.
const TOKEN_LETTERS = /[YyMDdHhmsSaAZQkxXwWgLz]/;

const ALL_TOKENS_SORTED = Array.from(ALL_KNOWN_TOKENS).sort(
  (a, b) => b.length - a.length,
);

interface Segment {
  text: string;
  start: number;
  end: number;
  escaped: boolean;
}

function splitEscaped(template: string): Segment[] {
  const segments: Segment[] = [];
  let i = 0;
  let start = 0;
  while (i < template.length) {
    if (template[i] === "[") {
      const close = template.indexOf("]", i + 1);
      if (close !== -1) {
        if (i > start) {
          segments.push({
            text: template.slice(start, i),
            start,
            end: i,
            escaped: false,
          });
        }
        segments.push({
          text: template.slice(i, close + 1),
          start: i,
          end: close + 1,
          escaped: true,
        });
        i = close + 1;
        start = i;
        continue;
      }
    }
    i++;
  }
  if (start < template.length) {
    segments.push({
      text: template.slice(start),
      start,
      end: template.length,
      escaped: false,
    });
  }
  return segments;
}

interface WordMatch {
  word: string;
  start: number;
  end: number;
  prevChar: string;
  nextChar: string;
}

function matchPluginTokensInChunk(chunk: string): string[] {
  const found: string[] = [];
  let i = 0;
  while (i < chunk.length) {
    let matched = "";
    for (const tok of ALL_TOKENS_SORTED) {
      if (chunk.startsWith(tok, i)) {
        matched = tok;
        break;
      }
    }
    if (matched) {
      found.push(matched);
      i += matched.length;
    } else {
      i += 1;
    }
  }
  return found;
}

export function analyzeFormatString(
  template: string,
  opts: FormatAnalyzeOptions,
): FormatDiagnostic[] {
  const diagnostics: FormatDiagnostic[] = [];
  const seen = new Set<string>();
  const push = (d: FormatDiagnostic) => {
    const key = `${d.messageId}:${d.token}:${d.plugin ?? ""}`;
    if (seen.has(key)) return;
    seen.add(key);
    diagnostics.push(d);
  };

  const segments = splitEscaped(template);
  const unescaped = segments.filter((s) => !s.escaped);
  // Build a masked string with escaped sections replaced by spaces to inspect context safely.
  const masked = segments
    .map((s) => (s.escaped ? " ".repeat(s.text.length) : s.text))
    .join("");

  const words: WordMatch[] = [];
  for (const seg of unescaped) {
    const re = /[A-Za-z]+/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(seg.text)) !== null) {
      const start = seg.start + m.index;
      const end = start + m[0].length;
      words.push({
        word: m[0],
        start,
        end,
        prevChar: start > 0 ? masked[start - 1] : "",
        nextChar: end < masked.length ? masked[end] : "",
      });
    }
  }

  let hasDayOfMonth = false;
  let hasHour12 = false;
  let hasHour24 = false;
  let hasMeridiem = false;

  // First pass: gather token presence from recognized tokens.
  const recognizedTokens: string[] = [];
  for (const w of words) {
    if (ALL_KNOWN_TOKENS.has(w.word)) {
      recognizedTokens.push(w.word);
      if (w.word === "D" || w.word === "DD") hasDayOfMonth = true;
      if (w.word === "h" || w.word === "hh") hasHour12 = true;
      if (
        w.word === "H" ||
        w.word === "HH" ||
        w.word === "k" ||
        w.word === "kk"
      )
        hasHour24 = true;
      if (w.word === "a" || w.word === "A") hasMeridiem = true;
    } else {
      // Check compound ISO-like runs such as "YYYYMMDD", "HHmmss", "mmss", "hha", "DDTHH", etc.
      const subTokens = matchPluginTokensInChunk(w.word);
      for (const tok of subTokens) {
        if (tok === "D" || tok === "DD") hasDayOfMonth = true;
        if (tok === "h" || tok === "hh") hasHour12 = true;
        if (tok === "H" || tok === "HH" || tok === "k" || tok === "kk")
          hasHour24 = true;
        if (tok === "a" || tok === "A") hasMeridiem = true;
      }
    }
  }

  const hasDateContext =
    /(?:^|[^A-Za-z])(?:YYYY|YY|yyyy|yy|MMMM|MMM|MM|M|DD|D|dd)(?:$|[^A-Za-z])/.test(
      masked,
    );
  const hasYear = /(?:^|[^A-Za-z])(?:YYYY|YY|yyyy|yy)(?:$|[^A-Za-z])/.test(
    masked,
  );
  const hasMonth = /(?:^|[^A-Za-z])(?:MMMM|MMM|MM|M)(?:$|[^A-Za-z])/.test(
    masked,
  );
  const hasTimeContext = /(?:HH|H|hh|h|ss|s):|:(?:mm|m|ss|s|MM)/.test(masked);

  // Second pass: diagnose each word/run.
  for (const w of words) {
    const { word, start, end, prevChar, nextChar } = w;

    // 1. Lowercase year: yyyy or yy (alone or embedded inside a compact run like yyyyMMdd).
    if (/yyyy/.test(word)) {
      push({ messageId: "lowercaseYear", token: "yyyy", suggestion: "YYYY" });
      continue;
    }
    if (word === "yy") {
      push({ messageId: "lowercaseYear", token: "yy", suggestion: "YY" });
      continue;
    }

    // 1b. Standalone uppercase Y in date context (Day.js requires YY or YYYY).
    if (word === "Y" && hasDateContext) {
      const dateSep =
        prevChar === "-" ||
        prevChar === "/" ||
        prevChar === "." ||
        nextChar === "-" ||
        nextChar === "/" ||
        nextChar === ".";
      if (dateSep) {
        push({
          messageId: "singleUppercaseYear",
          token: "Y",
          suggestion: "YYYY",
        });
        continue;
      }
    }

    // 1c. Lowercase sss used for milliseconds (Day.js requires uppercase SSS).
    if (word === "sss") {
      push({
        messageId: "lowercaseMilliseconds",
        token: "sss",
        suggestion: "SSS",
      });
      continue;
    }

    // 1d. Uppercase SS used in time context for seconds (Day.js requires lowercase ss).
    if (word === "SS" && hasTimeContext) {
      push({
        messageId: "uppercaseSeconds",
        token: "SS",
        suggestion: "ss",
      });
      continue;
    }

    // 2. Weekday "dd" used as day-of-month "DD" in date context.
    if (word === "dd") {
      const dateSep =
        prevChar === "-" ||
        prevChar === "/" ||
        prevChar === "." ||
        nextChar === "-" ||
        nextChar === "/" ||
        nextChar === ".";
      if (dateSep && (hasYear || hasMonth) && !hasDayOfMonth) {
        push({ messageId: "weekdayAsDate", token: "dd", suggestion: "DD" });
        continue;
      }
    }

    // 3. Minutes "mm" used in date position as month "MM".
    if (word === "mm") {
      const before = masked.slice(Math.max(0, start - 6), start);
      const after = masked.slice(end, Math.min(masked.length, end + 6));
      const inDateSep = /[-/.]$/.test(before) || /^[-/.]/.test(after);
      const inTimeSep = /:$/.test(before) || /^:/.test(after);
      const nearYearOrDay =
        /(?:YYYY|YY|DD|D)[-/.]$/.test(before) ||
        /^[-/.](?:YYYY|YY|DD|D)(?:$|[^A-Za-z])/.test(after);
      if (inDateSep && !inTimeSep && nearYearOrDay && hasDateContext) {
        push({ messageId: "minuteAsMonth", token: "mm", suggestion: "MM" });
        continue;
      }
    }

    // 4. Month "MM" used in time position as minutes "mm".
    if (word === "MM") {
      const before = masked.slice(Math.max(0, start - 4), start);
      const after = masked.slice(end, Math.min(masked.length, end + 4));
      const afterHourColon = /(?:HH|H|hh|h):$/.test(before);
      const beforeSecColon = /^:(?:ss|s)(?:$|[^A-Za-z])/.test(after);
      if (
        afterHourColon ||
        beforeSecColon ||
        (hasTimeContext && (before.endsWith(":") || after.startsWith(":")))
      ) {
        push({ messageId: "monthAsMinute", token: "MM", suggestion: "mm" });
        continue;
      }
    }

    // 5. Unescaped text vs valid token/compact token run.
    if (!ALL_KNOWN_TOKENS.has(word)) {
      if (word === "T" && start > 0 && end < masked.length) {
        // ISO 8601 date-time separator: YYYY-MM-DDTHH:mm:ss
        continue;
      }
      // Allow compact token runs like YYYYMMDD, HHmmss, HHmm, hA, DDMMYYYY, YYYYMMDDTHHmmss, ssSSS, etc.
      if (isValidCompactTokenRun(word)) {
        // Still check plugin tokens inside compact run.
        if (opts.knownPlugins) {
          for (const tok of matchPluginTokensInChunk(word)) {
            checkPluginToken(tok, opts, push);
          }
        }
        continue;
      }
      if (word.length >= 2 && TOKEN_LETTERS.test(word)) {
        push({
          messageId: "unescapedText",
          token: word,
          suggestion: `[${word}]`,
        });
      }
    } else if (opts.knownPlugins) {
      checkPluginToken(word, opts, push);
    }
  }

  // 6. 12-hour format without meridiem (a/A).
  if (hasHour12 && !hasMeridiem && !hasHour24) {
    const hToken = /\bhh\b/.test(masked) ? "hh" : "h";
    push({
      messageId: "twelveHourNoMeridiem",
      token: hToken,
      suggestion: hToken.toUpperCase(),
    });
  }

  return diagnostics;
}

function isValidCompactTokenRun(word: string): boolean {
  // Accept words made purely of multi-char tokens or standard ISO/compact combinations
  // like "YYYYMMDD", "HHmmss", "YYYYMMDDTHHmmssZ", "hhmma", "ssSSS", "hha".
  // Reject English words like "at", "of", "on", "to", "in", "from", "day", "the", "and".
  let i = 0;
  let multiCharTokens = 0;
  let totalTokens = 0;
  const compactTokens = [
    "YYYY",
    "MMMM",
    "dddd",
    "LLLL",
    "llll",
    "MMM",
    "ddd",
    "SSS",
    "LLL",
    "lll",
    "LTS",
    "YY",
    "MM",
    "DD",
    "dd",
    "HH",
    "hh",
    "mm",
    "ss",
    "ZZ",
    "Do",
    "LT",
    "LL",
    "ll",
    "T",
    "Z",
    "A",
    "a",
    "H",
    "h",
    "M",
    "D",
    "d",
    "m",
    "s",
  ];
  while (i < word.length) {
    let matched = "";
    for (const tok of compactTokens) {
      if (word.startsWith(tok, i)) {
        matched = tok;
        break;
      }
    }
    if (!matched) return false;
    totalTokens++;
    if (matched.length >= 2) multiCharTokens++;
    i += matched.length;
  }
  // Must have at least one multi-char token (e.g. HHmm, hha, YYYYMMDD)
  // so lowercase prose words made of single letters like "am", "as", "ad", "dm" aren't mistaken for token runs.
  return multiCharTokens >= 1 && totalTokens >= 1;
}

function checkPluginToken(
  token: string,
  opts: FormatAnalyzeOptions,
  push: (d: FormatDiagnostic) => void,
): void {
  if (ADVANCED_TOKEN_SET.has(token) && !opts.hasAdvancedFormat) {
    // "w", "ww", "W", "WW" belong to weekOfYear / isoWeek as well as advancedFormat;
    // only flag unambiguous advancedFormat tokens to avoid false positives.
    if (
      token === "Do" ||
      token === "Q" ||
      token === "X" ||
      token === "x" ||
      token === "k" ||
      token === "kk" ||
      token === "z" ||
      token === "zzz"
    ) {
      push({
        messageId: "missingPluginToken",
        token,
        plugin: "advancedFormat",
      });
    }
  } else if (LOCALIZED_TOKEN_SET.has(token) && !opts.hasLocalizedFormat) {
    push({
      messageId: "missingPluginToken",
      token,
      plugin: "localizedFormat",
    });
  }
}
