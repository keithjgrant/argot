import fs from 'node:fs';
import path from 'node:path';
import markdownIt from 'markdown-it';
import { buildReference, reloadTokenLoader } from './lib/reference.js';
import { docsStubs } from './lib/docs-stubs.js';
import docsHeadingsPlugin from './lib/docs-headings.js';

const markdown = markdownIt({ html: true, linkify: true });

// Eleventy's dependency scanner only parses JavaScript. Keep this native
// TypeScript import dynamic so it does not walk into src/.
const { processStylesheet } = await import('../src/processor/index.ts');

const CSS_IN = './website/styles/index.css';
const ARGOT_CONFIG = {
  processor: {
    lintConfig: './website/stylelint.config.js',
  },
};

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(docsHeadingsPlugin);
  eleventyConfig.addGlobalData('reference', () => buildReference());
  eleventyConfig.addGlobalData('docsStubs', docsStubs);

  eleventyConfig.addFilter('blogDate', formatBlogDate);
  eleventyConfig.addFilter('blogDateIso', formatBlogDateIso);
  eleventyConfig.addFilter('markdown', (value) =>
    value ? markdown.render(String(value)) : '',
  );

  eleventyConfig.setFrontMatterParsingOptions({
    excerpt: true,
    excerpt_separator: '<!-- more -->',
    excerpt_alias: 'excerpt',
  });

  eleventyConfig.addWatchTarget('./tokens/');
  eleventyConfig.addWatchTarget('./src/**/*.ts');
  eleventyConfig.addWatchTarget('./website/lib/');
  eleventyConfig.addWatchTarget('./website/styles/');
  eleventyConfig.on('eleventy.before', async ({ directories }) => {
    const cssOut = path.join(directories.output, 'assets/site.css');
    fs.mkdirSync(path.dirname(cssOut), { recursive: true });
    await processStylesheet(CSS_IN, cssOut, ARGOT_CONFIG);
  });
  eleventyConfig.on('eleventy.beforeWatch', async (changedFiles) => {
    if (changedFiles.some((file) => file.endsWith('.ts'))) {
      await reloadTokenLoader();
    }
  });
  eleventyConfig.addPassthroughCopy({ 'website/static': '.' });
  eleventyConfig.addPassthroughCopy({
    'website/assets': 'assets',
  });
  eleventyConfig.setNunjucksEnvironmentOptions({ autoescape: true });

  return {
    dir: {
      input: 'website/content',
      includes: '_includes',
      layouts: '_layouts',
      output: 'website/_site',
    },
    templateFormats: ['njk', 'md'],
    markdownTemplateEngine: 'njk',
    htmlTemplateEngine: 'njk',
    pathPrefix: process.env.WEBSITE_PATH_PREFIX || '/',
  };
}

/**
 * @param {Date | string | number} value
 * @returns {Date}
 */
function toUtcDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.valueOf())) {
    throw new TypeError(`Invalid blog date: ${String(value)}`);
  }
  return date;
}

/**
 * @param {Date | string | number} value
 * @returns {string}
 */
function formatBlogDate(value) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(toUtcDate(value));
}

/**
 * @param {Date | string | number} value
 * @returns {string}
 */
function formatBlogDateIso(value) {
  return toUtcDate(value).toISOString().slice(0, 10);
}
