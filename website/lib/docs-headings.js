import markdownIt from 'markdown-it';
import markdownItAnchor from 'markdown-it-anchor';

/**
 * Markdown-it library with h2/h3 anchors and `pageHeadings` on the render env.
 *
 * @param {import('@11ty/eleventy').EleventyConfig} eleventyConfig
 */
export default function docsHeadingsPlugin(eleventyConfig) {
  /** @type {{ slug: string, title: string, level: number }[]} */
  let pageHeadings = [];

  const md = markdownIt({ html: true }).use(markdownItAnchor, {
    level: [2, 3],
    permalink: markdownItAnchor.permalink.linkInsideHeader({
      class: 'heading-anchor',
    }),
    callback(token, { slug, title }) {
      pageHeadings.push({
        slug,
        title,
        level: Number(token.tag.slice(1)),
      });
    },
  });

  const render = md.render.bind(md);
  md.render = (source, env = {}) => {
    pageHeadings = [];
    const html = render(source, env);
    env.pageHeadings = pageHeadings;
    return html;
  };

  eleventyConfig.setLibrary('md', md);
}
