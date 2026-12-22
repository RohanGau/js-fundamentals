// Repo-specific checks for js-fundamentals, loaded by check-agents.mjs (shared, keep it identical).
// Turns AGENTS.md "Coding standards" rules into errors so agents get told, not just asked.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

export const required = [];

const SOURCE = /\.(js|ts|mjs)$/;

function walk(root, dir, out = []) {
  for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(root, rel, out);
    else if (SOURCE.test(e.name)) out.push(rel);
  }
  return out;
}

function specifierOf(node) {
  if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return node.moduleSpecifier;
  if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword)
    return node.arguments[0];
  if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument))
    return node.argument.literal;
}

export function check({ root, fail }) {
  for (const file of walk(root, 'src')) {
    // Parsed, not pattern-matched, so comments and strings cannot trigger the rule.
    const source = ts.createSourceFile(
      file,
      readFileSync(join(root, file), 'utf8'),
      ts.ScriptTarget.Latest
    );
    const visit = (node) => {
      const spec = specifierOf(node);
      if (
        spec &&
        ts.isStringLiteralLike(spec) &&
        /^\.{1,2}\//.test(spec.text) &&
        !spec.text.endsWith('.js')
      )
        fail(file, `relative import '${spec.text}' must end in .js (AGENTS.md Coding standards)`);
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
}
