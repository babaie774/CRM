import { readFileSync } from 'node:fs';
import { resolve, relative } from 'node:path';

import { globSync } from 'glob';
import ts from 'typescript';

type DecoratorAwareNode = ts.PropertyDeclaration;

type LegacyDecoratorNode = ts.Node & {
  decorators?: ts.NodeArray<ts.Decorator>;
};

function extractDecorators(node: ts.Node): readonly ts.Decorator[] | undefined {
  // TS >= 5.0 removed the `decorators` property from many nodes. We need to
  // access them via helper utilities to remain compatible.
  if (
    'decorators' in node &&
    Array.isArray((node as LegacyDecoratorNode).decorators)
  ) {
    return (node as LegacyDecoratorNode).decorators;
  }

  if (ts.canHaveDecorators(node)) {
    return ts.getDecorators(node);
  }

  return undefined;
}

interface EntityPropertyInfo {
  filePath: string;
  entityName: string;
  propertyName: string;
  isNullable: boolean;
  enumName?: string;
}

interface DtoPropertyInfo {
  filePath: string;
  className: string;
  propertyName: string;
  isOptionalProperty: boolean;
  hasIsOptionalDecorator: boolean;
  hasNotEmptyDecorator: boolean;
  hasEnumDecorator: boolean;
}

const PROJECT_ROOT = resolve(__dirname, '..');
const ENTITY_GLOB = 'src/**/domain/entity/**/*.entity.ts';
const DTO_GLOB = 'src/**/dto/**/*.ts';

type OutputFormat = 'text' | 'json';

interface CliOptions {
  format: OutputFormat;
  focus?: string;
  modules?: string[];
}

function parseCliOptions(argv: string[]): CliOptions {
  const options: CliOptions = {
    format: 'text',
  };

  argv.forEach(arg => {
    if (arg.startsWith('--format=')) {
      const [, value] = arg.split('=');
      if (value === 'json' || value === 'text') {
        options.format = value;
      }
    }

    if (arg.startsWith('--focus=')) {
      const [, value] = arg.split('=');
      if (value) {
        options.focus = value;
      }
    }

    if (arg.startsWith('--modules=')) {
      const [, value] = arg.split('=');
      if (value) {
        options.modules = value
          .split(',')
          .map(item => item.trim())
          .filter(Boolean);
      }
    }
  });

  return options;
}

function loadSourceFile(filePath: string): ts.SourceFile {
  const content = readFileSync(filePath, 'utf8');
  return ts.createSourceFile(
    filePath,
    content,
    ts.ScriptTarget.ES2022,
    true,
    ts.ScriptKind.TS
  );
}

function getDecoratorName(decorator: ts.Decorator): string | undefined {
  let expression = decorator.expression;
  if (ts.isCallExpression(expression)) {
    expression = expression.expression;
  }

  if (ts.isIdentifier(expression)) {
    return expression.text;
  }

  if (ts.isPropertyAccessExpression(expression)) {
    return expression.name.text;
  }

  return undefined;
}

function findDecorator(
  node: DecoratorAwareNode,
  decoratorNames: string[]
): ts.Decorator | undefined {
  const decorators = extractDecorators(node);
  return decorators?.find((decorator: ts.Decorator) => {
    const name = getDecoratorName(decorator);
    return name ? decoratorNames.includes(name) : false;
  });
}

function readBooleanLiteral(initializer: ts.Expression): boolean | undefined {
  if (initializer.kind === ts.SyntaxKind.TrueKeyword) {
    return true;
  }
  if (initializer.kind === ts.SyntaxKind.FalseKeyword) {
    return false;
  }
  return undefined;
}

function getColumnDecoratorInfo(
  decorator: ts.Decorator
): { isNullable: boolean; enumName?: string } | null {
  if (!ts.isCallExpression(decorator.expression)) {
    return null;
  }

  const args = decorator.expression.arguments;
  const objectLiteral = args.find(ts.isObjectLiteralExpression);

  if (!objectLiteral) {
    return { isNullable: false };
  }

  let isNullable = false;
  let enumName: string | undefined;

  for (const prop of objectLiteral.properties) {
    if (!ts.isPropertyAssignment(prop) || !ts.isIdentifier(prop.name)) {
      continue;
    }

    const propertyName = prop.name.text;
    if (propertyName === 'nullable') {
      const literalValue = readBooleanLiteral(prop.initializer);
      if (literalValue !== undefined) {
        isNullable = literalValue;
      }
    }

    if (propertyName === 'enum') {
      if (ts.isIdentifier(prop.initializer)) {
        enumName = prop.initializer.text;
      }
    }
  }

  return { isNullable, enumName };
}

function getPropertyName(node: ts.PropertyDeclaration): string {
  if (ts.isIdentifier(node.name)) {
    return node.name.text;
  }

  if (ts.isStringLiteral(node.name)) {
    return node.name.text;
  }

  return node.name.getText();
}

function collectEntityProperties(filePath: string): EntityPropertyInfo[] {
  const sourceFile = loadSourceFile(filePath);
  const properties: EntityPropertyInfo[] = [];

  function visit(node: ts.Node, currentClass?: string) {
    if (ts.isClassDeclaration(node) && node.name) {
      node.members.forEach(member => visit(member, node.name?.text));
      return;
    }

    if (ts.isPropertyDeclaration(node)) {
      const decorators = extractDecorators(node);
      if (!decorators || decorators.length === 0) {
        return;
      }
      const columnDecorator = findDecorator(node, ['Column']);
      if (!columnDecorator) {
        return;
      }

      const columnInfo = getColumnDecoratorInfo(columnDecorator);
      if (!columnInfo) {
        return;
      }

      properties.push({
        filePath,
        entityName: currentClass ?? 'AnonymousEntity',
        propertyName: getPropertyName(node),
        isNullable: columnInfo.isNullable,
        enumName: columnInfo.enumName,
      });
    }
  }

  sourceFile.forEachChild(node => visit(node));
  return properties;
}

function collectDtoProperties(filePath: string): DtoPropertyInfo[] {
  const sourceFile = loadSourceFile(filePath);
  const properties: DtoPropertyInfo[] = [];

  function visit(node: ts.Node, currentClass?: string) {
    if (ts.isClassDeclaration(node) && node.name) {
      const className = node.name.text;
      node.members.forEach(member => visit(member, className));
      return;
    }

    if (
      ts.isPropertyDeclaration(node) &&
      currentClass &&
      /\bRequestDto\b/.test(currentClass)
    ) {
      const decorators = extractDecorators(node) ?? [];
      const decoratorNames = decorators.map(
        (decorator: ts.Decorator) => getDecoratorName(decorator) ?? ''
      );

      properties.push({
        filePath,
        className: currentClass,
        propertyName: getPropertyName(node),
        isOptionalProperty: Boolean(node.questionToken),
        hasIsOptionalDecorator: decoratorNames.includes('IsOptional'),
        hasNotEmptyDecorator:
          decoratorNames.includes('IsNotEmpty') ||
          decoratorNames.includes('IsDefined'),
        hasEnumDecorator: decoratorNames.includes('IsEnum'),
      });
    }
  }

  sourceFile.forEachChild(node => visit(node));
  return properties;
}

function relativePath(filePath: string): string {
  return relative(PROJECT_ROOT, filePath);
}

function matchesModule(filePath: string, modules: string[]): boolean {
  const normalized = relativePath(filePath).toLowerCase().replace(/\\/g, '/');
  return modules.some(moduleName => {
    const needle = `/${moduleName.toLowerCase().trim()}/`;
    return normalized.includes(needle);
  });
}

function main() {
  const cliOptions = parseCliOptions(process.argv.slice(2));

  const entityFiles = globSync(ENTITY_GLOB, {
    cwd: PROJECT_ROOT,
    absolute: true,
    dot: false,
  });

  const dtoFiles = globSync(DTO_GLOB, {
    cwd: PROJECT_ROOT,
    absolute: true,
    dot: false,
  });

  const focusedEntityFiles = cliOptions.focus
    ? entityFiles.filter(file =>
        relativePath(file)
          .toLowerCase()
          .includes(cliOptions.focus!.toLowerCase())
      )
    : entityFiles;

  const focusedDtoFiles = cliOptions.focus
    ? dtoFiles.filter(file =>
        relativePath(file)
          .toLowerCase()
          .includes(cliOptions.focus!.toLowerCase())
      )
    : dtoFiles;

  const filteredEntityFiles =
    cliOptions.modules && cliOptions.modules.length > 0
      ? focusedEntityFiles.filter(file =>
          matchesModule(file, cliOptions.modules ?? [])
        )
      : focusedEntityFiles;

  const filteredDtoFiles =
    cliOptions.modules && cliOptions.modules.length > 0
      ? focusedDtoFiles.filter(file =>
          matchesModule(file, cliOptions.modules ?? [])
        )
      : focusedDtoFiles;

  const entityProperties = filteredEntityFiles.flatMap(collectEntityProperties);
  const dtoProperties = filteredDtoFiles.flatMap(collectDtoProperties);

  const warnings: string[] = [];

  const dtoPropsByName = dtoProperties.reduce<
    Record<string, DtoPropertyInfo[]>
  >((acc, prop) => {
    acc[prop.propertyName] = acc[prop.propertyName] || [];
    acc[prop.propertyName].push(prop);
    return acc;
  }, {});

  for (const entityProp of entityProperties) {
    const affectedDtoProps = dtoPropsByName[entityProp.propertyName] ?? [];
    if (!affectedDtoProps.length) {
      continue;
    }

    for (const dtoProp of affectedDtoProps) {
      if (entityProp.isNullable && !dtoProp.hasIsOptionalDecorator) {
        warnings.push(
          `[nullable-mismatch] ${entityProp.propertyName} is nullable in ${entityProp.entityName} (${relativePath(
            entityProp.filePath
          )}) but not marked @IsOptional in ${dtoProp.className} (${relativePath(
            dtoProp.filePath
          )})`
        );
      }

      if (!entityProp.isNullable && dtoProp.hasIsOptionalDecorator) {
        warnings.push(
          `[required-mismatch] ${entityProp.propertyName} is required in ${entityProp.entityName} (${relativePath(
            entityProp.filePath
          )}) but marked optional in ${dtoProp.className} (${relativePath(
            dtoProp.filePath
          )})`
        );
      }

      if (
        entityProp.enumName &&
        !dtoProp.hasEnumDecorator &&
        !dtoProp.propertyName.endsWith('Ids')
      ) {
        warnings.push(
          `[enum-missing] ${entityProp.propertyName} uses enum ${
            entityProp.enumName
          } in ${relativePath(
            entityProp.filePath
          )} but ${dtoProp.className} (${relativePath(
            dtoProp.filePath
          )}) lacks @IsEnum`
        );
      }
    }
  }

  for (const dtoProp of dtoProperties) {
    if (
      !dtoProp.isOptionalProperty &&
      !dtoProp.hasIsOptionalDecorator &&
      !dtoProp.hasNotEmptyDecorator
    ) {
      warnings.push(
        `[dto-required] ${dtoProp.className}.${dtoProp.propertyName} (${relativePath(
          dtoProp.filePath
        )}) is required but missing @IsNotEmpty/@IsDefined`
      );
    }
  }

  if (cliOptions.format === 'json') {
    console.log(
      JSON.stringify(
        {
          total: warnings.length,
          warnings,
        },
        null,
        2
      )
    );
    process.exitCode = warnings.length > 0 ? 1 : 0;
    return;
  }

  if (warnings.length === 0) {
    console.log('✅ No entity/DTO mismatches detected.');
    return;
  }

  console.warn(
    `⚠️ Detected ${warnings.length} potential entity/DTO mismatch${
      warnings.length > 1 ? 'es' : ''
    }:`
  );
  warnings.forEach(warning => {
    console.warn(` - ${warning}`);
  });

  process.exitCode = 1;
}

main();
