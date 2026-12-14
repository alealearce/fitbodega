// Page titles must name the brand once. The layout's title template adds the
// brand to every page title below it, so a page title that already names the
// brand shows it twice ("Our Story — BRAND | BRAND"; 40 pages on InfoSylvita,
// FitBodega and Maverick, 2026-12-14). Write the title without the brand, or
// pass it through brandedTitle() from lib/seo/title.ts, which sends a branded
// title out whole. Titles read from the database go through brandedTitle() too.
// Reads app/**/page.tsx and layout.tsx; runs in prebuild.
// Run: node scripts/check-titles.mjs [root]
import ts from 'typescript';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const BRAND = /fitbodega/i;
const root = process.argv[2] ?? '.';

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// The nearest `const name = ...` above `node`, inside the same function or file.
function resolve(node, name) {
  for (let n = node.parent; n; n = n.parent) {
    const statements = ts.isBlock(n) || ts.isSourceFile(n) ? n.statements : null;
    for (const s of statements ?? []) {
      if (!ts.isVariableStatement(s)) continue;
      for (const d of s.declarationList.declarations) {
        if (ts.isIdentifier(d.name) && d.name.text === name && d.initializer) return d.initializer;
      }
    }
  }
  return null;
}

function problem(value) {
  let e = value;
  while (ts.isParenthesizedExpression(e) || ts.isAsExpression(e)) e = e.expression;
  if (ts.isCallExpression(e) && ts.isIdentifier(e.expression) && e.expression.text === 'brandedTitle') return null;
  if (ts.isObjectLiteralExpression(e)) return null; // { absolute } or { default, template }
  if (ts.isIdentifier(e)) {
    const init = resolve(e, e.text);
    return init ? problem(init) : null;
  }
  const text = e.getText();
  return BRAND.test(text) || /\bSITE\.name\b/.test(text) ? text.replace(/\s+/g, ' ').slice(0, 90) : null;
}

// Objects that become a page's metadata: `export const metadata = {...}` and
// what generateMetadata returns. Open Graph and Twitter titles are not
// templated, so they may name the brand.
function metadataObjects(sf) {
  const out = [];
  const collectReturns = (fn) => {
    const visit = (n) => {
      if (ts.isReturnStatement(n) && n.expression && ts.isObjectLiteralExpression(n.expression)) out.push(n.expression);
      if (ts.isArrowFunction(fn) && n === fn.body && ts.isObjectLiteralExpression(n)) out.push(n);
      ts.forEachChild(n, visit);
    };
    visit(fn.body ?? fn);
  };
  const visit = (n) => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer) {
      if (n.name.text === 'metadata' && ts.isObjectLiteralExpression(n.initializer)) out.push(n.initializer);
      if (n.name.text === 'generateMetadata' && (ts.isArrowFunction(n.initializer) || ts.isFunctionExpression(n.initializer))) collectReturns(n.initializer);
    }
    if (ts.isFunctionDeclaration(n) && n.name?.text === 'generateMetadata' && n.body) collectReturns(n);
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}

// Next applies a layout's title template to the segments below it, not to a
// page beside it, so only a template in a folder above the file counts.
const appDir = join(root, 'app');
function templated(file) {
  for (let d = dirname(dirname(file)); d.startsWith(appDir); d = dirname(d)) {
    for (const n of ['layout.tsx', 'layout.ts']) {
      try { if (/\btemplate\s*:/.test(readFileSync(join(d, n), 'utf8'))) return true; } catch {}
    }
    if (d === appDir) break;
  }
  return false;
}

const problems = [];
for (const file of walk(appDir).filter((f) => /\/(page|layout)\.tsx?$/.test(f) && templated(f))) {
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  for (const obj of metadataObjects(sf)) {
    for (const p of obj.properties) {
      const isTitle = p.name && ts.isIdentifier(p.name) && p.name.text === 'title';
      if (!isTitle) continue;
      const value = ts.isShorthandPropertyAssignment(p) ? p.name : ts.isPropertyAssignment(p) ? p.initializer : null;
      const bad = value && problem(value);
      if (bad) problems.push(`${relative(root, file)}:${sf.getLineAndCharacterOfPosition(p.getStart()).line + 1}  ${bad}`);
    }
  }
}
if (problems.length) {
  console.error(`check-titles: ${problems.length} page title(s) name the brand, and the layout template adds it again.\nDrop the brand, or wrap the title in brandedTitle() from lib/seo/title.ts:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log('check-titles: every page title names the brand once');
