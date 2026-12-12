import type { RecipeType } from '@kitchen/shared-types';

import { normalizeRecipeTypes } from '../recipes/recipes.service';

/**
 * A recipe's meal types as any release has exported them.
 *
 * The file format has stayed at schema version 1 throughout, so the shape is
 * all there is to go on: absent before recipes had a type, a single value in
 * 0.6.0, and a list since. A backup is worth nothing if it only restores into
 * the version that wrote it.
 */
export function readExportedRecipeType(value: unknown): RecipeType[] {
  if (typeof value === 'string') return [value as RecipeType];
  return normalizeRecipeTypes(Array.isArray(value) ? (value as RecipeType[]) : undefined);
}
