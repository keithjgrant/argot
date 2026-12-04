---
layout: docs.njk
title: Is this production ready?
description: Status of Argot features in current beta release
permalink: /docs/beta-release/
humanReviewed: true
---

# Is this production ready?

Argot is currently [v0.1.0 beta](https://www.npmjs.com/package/argot-css). So
does that mean you can trust it in a real-world project?

Short answer: yes, just understand the limitations.

## Processor is ready to use

The [CSS processor]({{ '/docs/processor/' | url }}) is new, but it's stable and
ready to use in production sites. This site's CSS is built using it, and a
redesign of [sidecar.us](https://sidecar.us) using Argot processor is nearing
completion.

The processor uses PostCSS, which is well established. Only the `@import` plugin
is newer code here, but it is well-tested and has been proven for most common
use cases. The syntax used is similar or identical to many existing processors,
so migrating off Argot should be relatively straightforward should the need
arise.

Of course, report any bugs if you find them.

## Palette generation is adapted from proven code

The [palette generator]({{ '/docs/scaffold/palette-generator/' | url }}) is
primarily built from code used in another tool, the
[Theme Machine](https://tools.keithjgrant.com/theme-machine). This site has been
live and in use for a few years now, though the code had to be adapted a bit to
fit into the Argot use-case.

In my testing it produces good quality color scales, but it could use some more
battle testing after the refactoring.

## Other commands

Other Argot commands (`scaffold` and `semantics`) are primarily meant for
one-off use near the beginning of a project lifecycle. The code they produce is
yours to do with as you please.

In that regard, they are safe to use, since they are not intended to actively
manipulate your code after the initial scaffolding process. Use your best
judgement with the code they produce and edit it as you need — this is always
the model I've had in mind for them.

## Semantic token set may change

The set of [semantic tokens]({{ '/docs/scaffold/semantic-tokens/' | url }}) has
only been battle tested on a few smaller-scale projects. There is a chance these
will change prior to a v1.0 release; **I welcome feedback** to help refine them.

As mentioned above, the semantic custom properties this produces are your CSS to
do with as you need. Add to them or skip the ones you don't need.

## Lint rules are immature

Only one of three planned [lint rules]({{ '/docs/processor/linting/' | url }})
is implemented at this time. It is useful, but currently only supports a minimal
set of situations; it does not understand `light-dark()`, `color-mix()`, or
relative colors. I hope to add these features in the future.

---

[Report any bugs on GitHub](https://github.com/keithjgrant/argot/issues)
