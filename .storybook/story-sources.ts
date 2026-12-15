import fs from 'node:fs';
import path from 'node:path';
import * as ts from 'typescript';

interface ImportInfo {
  text: string;
  names: string[];
  sideEffect: boolean;
}

interface DeclInfo {
  names: string[];
  text: string;
  order: number;
  node: ts.Node;
}

interface StoryInfo {
  name: string;
  slug: string;
  node: ts.VariableDeclaration;
}

interface AnalyzedFile {
  source: ts.SourceFile;
  title: string | null;
  imports: ImportInfo[];
  decls: DeclInfo[];
  stories: StoryInfo[];
  meta: ts.ObjectLiteralExpression | null;
}

interface ArgEntry {
  key: string;
  value: ts.Expression;
}

function unwrapExpression(node: ts.Expression): ts.Expression {
  let current = node;
  while (
    ts.isParenthesizedExpression(current) ||
    ts.isAsExpression(current) ||
    ts.isSatisfiesExpression(current) ||
    ts.isNonNullExpression(current)
  ) {
    current = current.expression;
  }
  return current;
}

function lineIndent(sf: ts.SourceFile, start: number): number {
  const lineStart = sf.text.lastIndexOf('\n', start - 1) + 1;
  let indent = 0;
  while (lineStart + indent < sf.text.length && sf.text[lineStart + indent] === ' ') indent += 1;
  return indent;
}

function nodeText(node: ts.Node, sf: ts.SourceFile): string {
  const start = node.getStart(sf);
  const raw = sf.text.slice(start, node.getEnd());
  if (!raw.includes('\n')) return raw;
  const indent = lineIndent(sf, start);
  return raw
    .split('\n')
    .map((line, index) => {
      if (index === 0) return line;
      let remove = 0;
      while (remove < indent && remove < line.length && line[remove] === ' ') remove += 1;
      return line.slice(remove);
    })
    .join('\n');
}

function dedentText(text: string): string {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  while (lines.length > 0 && !lines[0]?.trim()) lines.shift();
  while (lines.length > 0 && !lines[lines.length - 1]?.trim()) lines.pop();
  const indents = lines
    .filter((line) => line.trim())
    .map((line) => (/^ */.exec(line) ?? [''])[0].length);
  const min = indents.length > 0 ? Math.min(...indents) : 0;
  return lines
    .map((line) => line.slice(Math.min(min, (/^ */.exec(line) ?? [''])[0].length)))
    .join('\n');
}

function indentLines(text: string, spaces: number): string {
  const prefix = ' '.repeat(spaces);
  return text
    .split('\n')
    .map((line) => (line.trim() ? `${prefix}${line}` : line))
    .join('\n');
}

function blockBodyText(block: ts.Block, sf: ts.SourceFile): string {
  const raw = sf.text.slice(block.getStart(sf) + 1, block.getEnd() - 1);
  return dedentText(raw);
}

function importNames(clause: ts.ImportClause | undefined): string[] {
  if (!clause) return [];
  const names: string[] = [];
  if (clause.name) names.push(clause.name.text);
  if (clause.namedBindings) {
    if (ts.isNamespaceImport(clause.namedBindings)) names.push(clause.namedBindings.name.text);
    else {
      for (const element of clause.namedBindings.elements) names.push(element.name.text);
    }
  }
  return names;
}

function slugifyStoryName(name: string): string {
  return (name.match(/[A-Z]+(?=[A-Z][a-z])|[A-Z]?[a-z]+|[A-Z]+|[0-9]+/g) ?? [])
    .map((part) => part.toLowerCase())
    .join('-');
}

function propertyKeyName(name: ts.PropertyName, sf: ts.SourceFile): string | null {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) {
    return name.text;
  }
  if (ts.isComputedPropertyName(name)) return name.getText(sf);
  return null;
}

function getProperty(
  object: ts.ObjectLiteralExpression | null,
  name: string,
  sf: ts.SourceFile
): ts.Expression | undefined {
  if (!object) return undefined;
  for (const property of object.properties) {
    if (ts.isPropertyAssignment(property)) {
      if (propertyKeyName(property.name, sf) === name) return property.initializer;
    } else if (ts.isShorthandPropertyAssignment(property) && property.name.text === name) {
      return property.name;
    }
  }
  return undefined;
}

function stringLiteralValue(node: ts.Expression | undefined): string | null {
  if (!node) return null;
  const expr = unwrapExpression(node);
  if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) return expr.text;
  return null;
}

function collectIdentifiers(node: ts.Node, names: Set<string>): void {
  if (ts.isIdentifier(node)) names.add(node.text);
  ts.forEachChild(node, (child) => collectIdentifiers(child, names));
}

function analyze(filePath: string, text: string): AnalyzedFile {
  const source = ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const imports: ImportInfo[] = [];
  const decls: DeclInfo[] = [];
  const stories: StoryInfo[] = [];
  let meta: ts.ObjectLiteralExpression | null = null;

  for (const statement of source.statements) {
    if (ts.isImportDeclaration(statement)) {
      const clause = statement.importClause;
      imports.push({
        text: nodeText(statement, source).trim(),
        names: importNames(clause),
        sideEffect: !clause,
      });
      continue;
    }

    if (ts.isVariableStatement(statement)) {
      const exported =
        statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) ??
        false;
      for (const declaration of statement.declarationList.declarations) {
        if (!ts.isIdentifier(declaration.name)) continue;
        const name = declaration.name.text;
        const typeText = declaration.type?.getText(source).trim() ?? '';
        if (exported && /^Story(?:Obj)?\b/.test(typeText)) {
          stories.push({ name, slug: slugifyStoryName(name), node: declaration });
          continue;
        }
        if (name === 'meta') {
          const initializer = declaration.initializer
            ? unwrapExpression(declaration.initializer)
            : undefined;
          if (initializer && ts.isObjectLiteralExpression(initializer)) meta = initializer;
          continue;
        }
        decls.push({
          names: [name],
          text: nodeText(statement, source).trim(),
          order: decls.length,
          node: statement,
        });
      }
      continue;
    }

    if (
      ts.isFunctionDeclaration(statement) ||
      ts.isClassDeclaration(statement) ||
      ts.isInterfaceDeclaration(statement) ||
      ts.isTypeAliasDeclaration(statement) ||
      ts.isEnumDeclaration(statement)
    ) {
      const name = statement.name?.text;
      if (name) {
        decls.push({
          names: [name],
          text: nodeText(statement, source).trim(),
          order: decls.length,
          node: statement,
        });
      }
    }
  }

  const title = stringLiteralValue(getProperty(meta, 'title', source));
  return { source, title, imports, decls, stories, meta };
}

function collectArgs(
  meta: ts.ObjectLiteralExpression | null,
  story: ts.ObjectLiteralExpression,
  sf: ts.SourceFile
): ArgEntry[] {
  const entries = new Map<string, ts.Expression>();
  const add = (object: ts.ObjectLiteralExpression | null): void => {
    const args = getProperty(object, 'args', sf);
    if (!args) return;
    const unwrapped = unwrapExpression(args);
    if (!ts.isObjectLiteralExpression(unwrapped)) return;
    for (const property of unwrapped.properties) {
      if (ts.isPropertyAssignment(property)) {
        const key = propertyKeyName(property.name, sf);
        if (key) entries.set(key, property.initializer);
      } else if (ts.isShorthandPropertyAssignment(property)) {
        entries.set(property.name.text, property.name);
      }
    }
  };
  add(meta);
  add(story);
  return [...entries.entries()].map(([key, value]) => ({ key, value }));
}

function formatArgsConst(name: string, args: ArgEntry[], sf: ts.SourceFile): string {
  if (args.length === 0) return `const ${name} = {};`;
  const lines = args.map(({ key, value }) => {
    const text = nodeText(value, sf);
    const continuation = text
      .split('\n')
      .map((line, index) => (index === 0 ? line : `  ${line}`))
      .join('\n');
    return `  ${key}: ${continuation},`;
  });
  return `const ${name} = {\n${lines.join('\n')}\n};`;
}

function isStringLike(node: ts.Expression): string | null {
  const expr = unwrapExpression(node);
  if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) return expr.text;
  return null;
}

function formatJsxAttribute(key: string, value: ts.Expression, sf: ts.SourceFile): string {
  const expr = unwrapExpression(value);
  if (expr.kind === ts.SyntaxKind.TrueKeyword) return key;
  const literal = isStringLike(value);
  if (literal !== null && !literal.includes('"') && !literal.includes('\n')) {
    return `${key}="${literal}"`;
  }
  const text = nodeText(value, sf);
  const continuation = text
    .split('\n')
    .map((line, index) => (index === 0 ? line : `  ${line}`))
    .join('\n');
  return `${key}={${continuation}}`;
}

function formatChildren(value: ts.Expression, sf: ts.SourceFile): string {
  const literal = isStringLike(value);
  if (literal !== null && !/[{}<>\n]/.test(literal)) return literal;
  return `{${nodeText(value, sf)}}`;
}

function synthesizeJsx(component: string, args: ArgEntry[], sf: ts.SourceFile): string {
  const children = args.find((entry) => entry.key === 'children');
  const attrs = args.filter((entry) => entry.key !== 'children');
  const attrParts = attrs.map(({ key, value }) => formatJsxAttribute(key, value, sf));
  const multiline =
    attrParts.some((part) => part.includes('\n')) ||
    attrParts.some((part) => part.length > 80) ||
    (children ? formatChildren(children.value, sf).includes('\n') : false);
  const child = children ? formatChildren(children.value, sf) : '';

  if (!multiline) {
    const open = attrParts.length > 0 ? `<${component} ${attrParts.join(' ')}` : `<${component}`;
    if (!child) return `${open} />`;
    return `${open}>${child}</${component}>`;
  }

  const lines: string[] = [`<${component}`];
  for (const part of attrParts) {
    lines.push(
      ...part
        .split('\n')
        .map((line, index) => (index === 0 ? `  ${line}` : `  ${line}`))
    );
  }
  if (child) {
    lines.push('>');
    lines.push(...child.split('\n').map((line) => `  ${line}`));
    lines.push(`</${component}>`);
  } else {
    lines.push('/>');
  }
  return lines.join('\n');
}

function renderFunctionInfo(
  expression: ts.Expression,
  sf: ts.SourceFile
): { params: string[]; body: ts.ConciseBody } | null {
  const expr = unwrapExpression(expression);
  if (ts.isArrowFunction(expr)) {
    const params = expr.parameters.map((param) => param.name.getText(sf));
    return { params, body: expr.body };
  }
  if (ts.isFunctionExpression(expr)) {
    const params = expr.parameters.map((param) => param.name.getText(sf));
    return { params, body: expr.body };
  }
  return null;
}

function storyCode(analysis: AnalyzedFile, story: StoryInfo): string | null {
  const sf = analysis.source;
  const initializer = story.node.initializer;
  if (!initializer) return null;
  const storyObject = unwrapExpression(initializer);
  if (!ts.isObjectLiteralExpression(storyObject)) return null;

  const args = collectArgs(analysis.meta, storyObject, sf);
  const referenced = new Set<string>();
  const renderExpression = getProperty(storyObject, 'render', sf);
  let body: string;

  if (renderExpression) {
    const info = renderFunctionInfo(renderExpression, sf);
    if (!info) return null;
    if (info.params.includes('context')) return null;
    const argsParam = info.params[0];
    if (info.params.some((param) => param !== 'args' && param !== '_args')) return null;

    const argsDecl = argsParam === 'args' ? formatArgsConst('args', args, sf) : '';
    collectIdentifiers(info.body, referenced);
    if (argsParam === 'args') {
      for (const arg of args) collectIdentifiers(arg.value, referenced);
    }

    if (ts.isBlock(info.body)) {
      const inner = blockBodyText(info.body, sf);
      body = [argsDecl, inner].filter(Boolean).join('\n\n');
    } else {
      const expression = unwrapExpression(info.body as ts.Expression);
      body = [argsDecl, `return ${nodeText(expression, sf)};`].filter(Boolean).join('\n\n');
    }
  } else {
    const component = getProperty(analysis.meta, 'component', sf);
    const componentName = component ? unwrapExpression(component) : null;
    if (!componentName || !ts.isIdentifier(componentName)) return null;
    referenced.add(componentName.text);
    for (const arg of args) collectIdentifiers(arg.value, referenced);
    body = `return ${synthesizeJsx(componentName.text, args, sf)};`;
  }

  const selected = new Map<number, DeclInfo>();
  let changed = true;
  while (changed) {
    changed = false;
    for (const decl of analysis.decls) {
      if (selected.has(decl.order)) continue;
      if (decl.names.some((name) => referenced.has(name))) {
        selected.set(decl.order, decl);
        collectIdentifiers(decl.node, referenced);
        changed = true;
      }
    }
  }

  const usedImports = analysis.imports.filter(
    (item) => item.sideEffect || item.names.some((name) => referenced.has(name))
  );
  const usedDecls = [...selected.values()].sort((left, right) => left.order - right.order);
  const parts: string[] = [];
  if (usedImports.length > 0) parts.push(usedImports.map((item) => item.text).join('\n'));
  if (usedDecls.length > 0) parts.push(usedDecls.map((decl) => decl.text).join('\n\n'));
  parts.push(
    `export function ${story.name}() {\n${indentLines(dedentText(body), 2)}\n}`
  );
  return parts.join('\n\n');
}

function storyFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) return storyFiles(full);
    return entry.name.endsWith('.stories.tsx') ? [full] : [];
  });
}

export function buildStorySources(root = path.resolve(process.cwd(), 'src')): Record<
  string,
  Record<string, string>
> {
  const result: Record<string, Record<string, string>> = {};
  for (const file of storyFiles(root)) {
    const text = fs.readFileSync(file, 'utf8');
    const analysis = analyze(file, text);
    if (!analysis.title) continue;
    for (const story of analysis.stories) {
      const code = storyCode(analysis, story);
      if (!code) continue;
      result[analysis.title] ??= {};
      const bucket = result[analysis.title];
      if (bucket) bucket[story.slug] = code;
    }
  }
  return result;
}
