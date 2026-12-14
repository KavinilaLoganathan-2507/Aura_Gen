import { parse } from "@babel/parser";
import _traverse, { type NodePath, type TraverseOptions } from "@babel/traverse";
import _generate, { type GeneratorOptions } from "@babel/generator";
import * as t from "@babel/types";
import {
  APPROVED_COMPONENT_SET,
  type ASTValidationReport,
  type AdaptiveUISchema,
} from "@auragen/shared";

type TraverseFn = (parent: t.Node, opts: TraverseOptions) => void;
type GenerateFn = (ast: t.Node, opts?: GeneratorOptions) => { code: string };

// Handle CommonJS/ESM default interop in NodeNext for @babel/traverse and @babel/generator
const traverse: TraverseFn =
  ((_traverse as unknown as { default?: TraverseFn }).default ??
    (_traverse as unknown as TraverseFn));
const generate: GenerateFn =
  ((_generate as unknown as { default?: GenerateFn }).default ??
    (_generate as unknown as GenerateFn));

const DISALLOWED_IDENTIFIERS = new Set([
  "eval",
  "Function",
  "window",
  "document",
  "globalThis",
  "process",
  "require",
  "fetch",
  "XMLHttpRequest",
  "WebSocket",
  "localStorage",
  "sessionStorage",
  "__proto__",
  "constructor",
  "prototype",
]);

const DISALLOWED_JSX_ATTRIBUTES = new Set([
  "dangerouslySetInnerHTML",
  "innerHTML",
  "outerHTML",
]);

/**
 * Generates a deterministic, declarative JSX preview representation of an AdaptiveUISchema
 * for auditability and AST validation inspection.
 * Note: The frontend renders the validated JSON schema directly via an allowlisted React registry,
 * never executing generated JS strings with eval/Function.
 */
export function renderSchemaToDeclarativeJsx(schema: AdaptiveUISchema): string {
  const stepElements = schema.steps
    .map((step) => {
      const fieldElements = step.fields
        .map((field) => {
          return `      <${field.component} name=${JSON.stringify(field.fieldName)} section=${JSON.stringify(field.section)} label=${JSON.stringify(field.label)} prompt=${JSON.stringify(field.prompt)} required={${field.required}} />`;
        })
        .join("\n");

      const summaryTag = step.showFinancialSummary
        ? `\n      <SummaryCard section="summary" />`
        : "";

      return [
        `    <WizardStep id=${JSON.stringify(step.id)} title=${JSON.stringify(step.title)}>`,
        `      <QuestionPrompt message=${JSON.stringify(step.assistantMessage)} />`,
        fieldElements + summaryTag,
        `    </WizardStep>`,
      ].join("\n");
    })
    .join("\n");

  return [
    `export function AdaptiveWizardView() {`,
    `  return (`,
    `    <WizardContainer title=${JSON.stringify(schema.title)} targetSection=${JSON.stringify(schema.targetSection)}>`,
    `      <HelperBanner text=${JSON.stringify(schema.detectedIssue)} />`,
    stepElements,
    `      <ActionRow />`,
    `    </WizardContainer>`,
    `  );`,
    `}`,
  ].join("\n");
}

/**
 * Parses and statically inspects generated JSX/TSX code using Babel AST.
 * Parsing alone does not make arbitrary JavaScript safe; this validator enforces
 * an allowlist of approved JSX components and rejects imports, dynamic execution,
 * DOM/global escapes, and unsafe member expressions.
 */
export function validateAdaptiveCodeAST(sourceCode: string): {
  report: ASTValidationReport;
  sanitizedCode: string | null;
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  const disallowedPatterns: string[] = [];
  const approvedComponentsFound = new Set<string>();
  let inspectedNodes = 0;

  let ast: t.File;
  try {
    ast = parse(sourceCode, {
      sourceType: "module",
      plugins: ["jsx", "typescript"],
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to parse source code.";
    return {
      report: {
        valid: false,
        inspectedNodes: 0,
        approvedComponents: [],
        disallowedPatterns: ["SyntaxError"],
        errors: [`Babel syntax error: ${msg}`],
        warnings: [],
        validatedAt: Date.now(),
      },
      sanitizedCode: null,
    };
  }

  traverse(ast, {
    enter(path: NodePath) {
      inspectedNodes += 1;

      if (t.isImportDeclaration(path.node)) {
        const msg = `Unauthorized import statement from '${path.node.source.value}'`;
        disallowedPatterns.push("ImportDeclaration");
        errors.push(msg);
      }

      if (t.isNewExpression(path.node)) {
        if (t.isIdentifier(path.node.callee) && path.node.callee.name === "Function") {
          disallowedPatterns.push("new Function()");
          errors.push("Dynamic Function constructor is strictly prohibited.");
        }
      }

      if (t.isCallExpression(path.node)) {
        if (t.isImport(path.node.callee)) {
          disallowedPatterns.push("dynamic import()");
          errors.push("Dynamic import() expressions are strictly prohibited.");
        }
        if (t.isIdentifier(path.node.callee)) {
          const calleeName = path.node.callee.name;
          if (DISALLOWED_IDENTIFIERS.has(calleeName)) {
            disallowedPatterns.push(`${calleeName}()`);
            errors.push(`Disallowed function call '${calleeName}()' detected.`);
          }
        }
      }

      if (t.isIdentifier(path.node) && DISALLOWED_IDENTIFIERS.has(path.node.name)) {
        // Avoid duplicate error if already flagged as CallExpression callee
        const parent = path.parent;
        const alreadyFlagged =
          (t.isCallExpression(parent) && parent.callee === path.node) ||
          (t.isNewExpression(parent) && parent.callee === path.node);
        if (!alreadyFlagged) {
          disallowedPatterns.push(path.node.name);
          errors.push(`Disallowed global or unsafe identifier '${path.node.name}' referenced.`);
        }
      }

      if (t.isJSXOpeningElement(path.node)) {
        if (t.isJSXIdentifier(path.node.name)) {
          const tagName = path.node.name.name;
          if (APPROVED_COMPONENT_SET.has(tagName)) {
            approvedComponentsFound.add(tagName);
          } else {
            disallowedPatterns.push(`<${tagName}>`);
            errors.push(
              `Unapproved JSX component '<${tagName}>'. Only components in the Approved Component Registry are permitted.`,
            );
          }
        } else {
          disallowedPatterns.push("JSXMemberExpression");
          errors.push("Nested JSX member expressions (e.g., <Foo.Bar>) are not allowed.");
        }
      }

      if (t.isJSXAttribute(path.node) && t.isJSXIdentifier(path.node.name)) {
        const attrName = path.node.name.name;
        if (DISALLOWED_JSX_ATTRIBUTES.has(attrName)) {
          disallowedPatterns.push(attrName);
          errors.push(`Unsafe JSX attribute '${attrName}' is prohibited.`);
        }
        if (/^on[A-Z]/.test(attrName)) {
          warnings.push(
            `Inline event handler '${attrName}' detected; declarative schema bindings are preferred.`,
          );
        }
      }
    },
  });

  if (errors.length > 0) {
    return {
      report: {
        valid: false,
        inspectedNodes,
        approvedComponents: Array.from(approvedComponentsFound),
        disallowedPatterns: Array.from(new Set(disallowedPatterns)),
        errors,
        warnings,
        validatedAt: Date.now(),
      },
      sanitizedCode: null,
    };
  }

  const output = generate(ast, { concise: false });
  return {
    report: {
      valid: true,
      inspectedNodes,
      approvedComponents: Array.from(approvedComponentsFound),
      disallowedPatterns: [],
      errors: [],
      warnings,
      validatedAt: Date.now(),
    },
    sanitizedCode: output.code,
  };
}
