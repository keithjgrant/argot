import path from 'node:path';
import { select } from '@inquirer/prompts';
import { outputPathExists } from '../../lib/writeOutput.ts';
import type { InitPlan } from './plan.ts';

type OverwriteChoice = 'skip' | 'overwrite' | 'cancel';

interface InitWriteDispositions {
  forcePaths: ReadonlySet<string>;
  skipPaths: ReadonlySet<string>;
  cancelled: boolean;
}

async function promptInitOverwrites(
  plan: InitPlan,
  cwd: string = process.cwd(),
): Promise<InitWriteDispositions> {
  const conflicts = existingInitOutputPaths(plan, cwd);
  if (conflicts.length === 0) {
    return {
      forcePaths: new Set(),
      skipPaths: new Set(),
      cancelled: false,
    };
  }

  const choices: OverwriteChoice[] = [];
  for (const resolved of conflicts) {
    const display = path.relative(cwd, resolved) || path.basename(resolved);
    const choice = await select<OverwriteChoice>({
      message: `${display} already exists`,
      choices: [
        { name: 'Skip this file', value: 'skip' },
        { name: 'Overwrite', value: 'overwrite' },
        { name: 'Cancel all', value: 'cancel' },
      ],
      default: 'skip',
    });
    choices.push(choice);
    const dispositions = buildInitWriteDispositions(conflicts, choices);
    if (dispositions.cancelled) {
      return dispositions;
    }
  }

  return buildInitWriteDispositions(conflicts, choices);
}

/** Pure mapping from per-file prompts to path sets (for tests and prompt loop). */
function buildInitWriteDispositions(
  conflicts: readonly string[],
  choices: readonly OverwriteChoice[],
): InitWriteDispositions {
  const forcePaths = new Set<string>();
  const skipPaths = new Set<string>();
  const count = Math.min(conflicts.length, choices.length);

  for (let index = 0; index < count; index++) {
    const choice = choices[index];
    if (choice === 'cancel') {
      return { forcePaths, skipPaths, cancelled: true };
    }
    if (choice === 'overwrite') {
      forcePaths.add(conflicts[index]);
    } else {
      skipPaths.add(conflicts[index]);
    }
  }

  return { forcePaths, skipPaths, cancelled: false };
}

function existingInitOutputPaths(plan: InitPlan, cwd: string): string[] {
  return plan.outputPaths
    .map((filePath) => path.resolve(cwd, filePath))
    .filter((resolved) => outputPathExists(resolved));
}

export {
  existingInitOutputPaths,
  promptInitOverwrites,
  buildInitWriteDispositions,
  type InitWriteDispositions,
};
