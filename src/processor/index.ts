import fs from 'node:fs/promises';
import postcss, { type AcceptedPlugin } from 'postcss';
import reporter from 'postcss-reporter';
import cssnano from 'cssnano';
import stylelint from 'stylelint';
import atImport from './atImport.ts';
import { argotCssParser } from './parseStylesheet.ts';
import { print } from '../cli/print.ts';
import { ANSI_GREEN } from '../cli/ansiColors.ts';
import defaultLintConfig from './stylelintDefault.ts';
import type { ArgotConfig } from '../config/types.ts';

/**
 * Processes stylesheet and outputs destination css
 * @param sourceFile fully-qualified source filename
 * @param destFile  fully-qualified destination filename
 */
async function processStylesheet(
  sourceFile: string,
  destFile: string,
  config: ArgotConfig,
) {
  let css;
  try {
    css = await fs.readFile(sourceFile, 'utf8');
  } catch (error) {
    throw new Error(
      `Cannot read stylesheet "${sourceFile}": ${(error as NodeJS.ErrnoException).code}`,
      { cause: error },
    );
  }

  const minify = config.processor?.minify ?? true;

  if (minify === 'both') {
    const unminified = await runPipeline(
      css,
      sourceFile,
      destFile,
      config,
      false,
    );
    await writeProcessedCss(destFile, unminified.css);

    const minDest = minifiedDestination(destFile);
    const minified = await postcss([cssnano()]).process(unminified.css, {
      from: destFile,
      to: minDest,
    });
    await writeProcessedCss(minDest, minified.css);
    return;
  }

  const result = await runPipeline(
    css,
    sourceFile,
    destFile,
    config,
    minify === true,
  );
  await writeProcessedCss(destFile, result.css);
}

async function runPipeline(
  css: string,
  from: string,
  to: string,
  config: ArgotConfig,
  minify: boolean,
) {
  return postcss(
    buildPipelinePlugins(config.processor?.lintConfig, minify),
  ).process(css, { from, to, parser: argotCssParser });
}

function buildPipelinePlugins(
  lintConfig: string | undefined,
  minify: boolean,
): AcceptedPlugin[] {
  const plugins: AcceptedPlugin[] = [atImport(), getStylelint(lintConfig)];
  if (minify) {
    plugins.push(cssnano());
  }
  plugins.push(reporter({ clearReportedMessages: true }));
  return plugins;
}

function minifiedDestination(destFile: string): string {
  return /\.css$/i.test(destFile)
    ? destFile.replace(/\.css$/i, '.min.css')
    : `${destFile}.min.css`;
}

async function writeProcessedCss(destFile: string, css: string) {
  try {
    await fs.writeFile(destFile, css);
    print(`Wrote output CSS: ${destFile}\n`, ANSI_GREEN);
  } catch (error) {
    throw new Error(
      `Cannot write stylesheet ${destFile}: ${(error as NodeJS.ErrnoException).code}\n`,
      { cause: error },
    );
  }
}

function getStylelint(userConfigFile?: string) {
  if (userConfigFile) {
    return stylelint({ configFile: userConfigFile });
  }

  return stylelint({ config: defaultLintConfig });
}

export { processStylesheet };
