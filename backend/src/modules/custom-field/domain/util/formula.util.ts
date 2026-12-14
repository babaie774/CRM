/**
 * A tiny arithmetic language for computed fields (11.06): numbers, field
 * keys, + - * / and parentheses. No function calls, no eval.
 */
type Token =
  | { kind: 'number'; value: number }
  | { kind: 'name'; value: string }
  | { kind: 'op'; value: string };

const TOKEN_PATTERN = /\s*(?:(\d+(?:\.\d+)?)|([a-z][a-z0-9_]*)|([-+*/()]))/y;

const tokenize = (formula: string): Token[] | null => {
  const tokens: Token[] = [];
  TOKEN_PATTERN.lastIndex = 0;
  let rest = formula.trim();
  while (rest.length) {
    TOKEN_PATTERN.lastIndex = 0;
    const match = TOKEN_PATTERN.exec(rest);
    if (!match) return null;
    if (match[1]) tokens.push({ kind: 'number', value: Number(match[1]) });
    else if (match[2]) tokens.push({ kind: 'name', value: match[2] });
    else tokens.push({ kind: 'op', value: match[3] });
    rest = rest.slice(match[0].length).trimStart();
  }
  return tokens;
};

type Node =
  | { kind: 'number'; value: number }
  | { kind: 'name'; value: string }
  | { kind: 'negate'; operand: Node }
  | { kind: 'binary'; op: string; left: Node; right: Node };

class Parser {
  private index = 0;

  constructor(private readonly tokens: Token[]) {}

  parse(): Node | null {
    const node = this.expression();
    return node && this.index === this.tokens.length ? node : null;
  }

  private peek(): Token | undefined {
    return this.tokens[this.index];
  }

  private isOp(...ops: string[]): boolean {
    const token = this.peek();
    return token?.kind === 'op' && ops.includes(token.value);
  }

  private expression(): Node | null {
    return this.chain(() => this.term(), '+', '-');
  }

  private term(): Node | null {
    return this.chain(() => this.factor(), '*', '/');
  }

  private chain(next: () => Node | null, ...ops: string[]): Node | null {
    let left = next();
    while (left && this.isOp(...ops)) {
      const op = (this.tokens[this.index++] as { value: string }).value;
      const right = next();
      if (!right) return null;
      left = { kind: 'binary', op, left, right };
    }
    return left;
  }

  private factor(): Node | null {
    const token = this.peek();
    if (!token) return null;
    this.index += 1;
    if (token.kind === 'number' || token.kind === 'name') return token;
    if (token.value === '-') {
      const operand = this.factor();
      return operand ? { kind: 'negate', operand } : null;
    }
    if (token.value === '(') {
      const inner = this.expression();
      if (!inner || !this.isOp(')')) return null;
      this.index += 1;
      return inner;
    }
    return null;
  }
}

const parse = (formula: string): Node | null => {
  const tokens = tokenize(formula);
  return tokens?.length ? new Parser(tokens).parse() : null;
};

const collectNames = (node: Node, into: Set<string>): Set<string> => {
  if (node.kind === 'name') into.add(node.value);
  if (node.kind === 'negate') collectNames(node.operand, into);
  if (node.kind === 'binary') {
    collectNames(node.left, into);
    collectNames(node.right, into);
  }
  return into;
};

/** Field keys a formula uses, or null when it does not parse. */
export const formulaVariables = (formula: string): string[] | null => {
  const node = parse(formula);
  return node ? Array.from(collectNames(node, new Set())) : null;
};

const evaluate = (node: Node, values: Record<string, number>): number => {
  switch (node.kind) {
    case 'number':
      return node.value;
    case 'name':
      return values[node.value] ?? Number.NaN;
    case 'negate':
      return -evaluate(node.operand, values);
    default: {
      const left = evaluate(node.left, values);
      const right = evaluate(node.right, values);
      if (node.op === '+') return left + right;
      if (node.op === '-') return left - right;
      if (node.op === '*') return left * right;
      return left / right;
    }
  }
};

/** The result, or null when the formula is bad, a value is missing or it divides by zero. */
export const evaluateFormula = (
  formula: string,
  values: Record<string, number>
): number | null => {
  const node = parse(formula);
  if (!node) return null;
  const result = evaluate(node, values);
  return Number.isFinite(result) ? result : null;
};
