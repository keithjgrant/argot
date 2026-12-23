const USAGE = `Usage:
  argot [sourceFile.css] [destFile.css]   Process CSS
  argot init                              Interactive project setup (TTY only)
  argot scaffold [--directory "./path/to/directory"] [--force] [--dry-run]
                                          Write new project CSS scaffold
  argot semantics [path] [--extended] [--force] [--dry-run]
                                          Write semantic CSS template (default: ./vars-semantic.css)
  argot semantics [path] --populate <scale> [--color-mode light|dark|both]
                                          Prefill empty semantic color tokens from a palette scale
  argot palette [output.css] [--force] [--dry-run]
                                          Write primitive CSS (default: ./vars-primitive.css)
  argot palette --add [<color> | <name> <color>] [--dry-run]
                                          Add a seed color to config and regenerate CSS
  argot palette --remove [<name>] [--dry-run]
                                          Remove a seed color from config and regenerate CSS
  argot help                              Show this help

Options:
  --extended   Include extended-tier tokens (default: core only)

Examples:
  npx argot-css semantics
  npx argot-css semantics --extended
  npx argot-css semantics ./styles/tokens.css --extended
`;

export { USAGE };
