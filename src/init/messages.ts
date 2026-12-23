const INIT_NON_TTY_MESSAGE = `argot init requires an interactive terminal (TTY).

For scripts and CI, use the non-interactive commands instead:
  argot scaffold [--directory ./styles] [--force]
  argot palette [output.css] [--force]
  argot semantics [path] [--extended] [--force]
`;

export { INIT_NON_TTY_MESSAGE };
