import { createHash } from 'node:crypto';

import { computeRecipeHash, type RecipeHashInput } from './recipe-hash';

const base: RecipeHashInput = {
  title: 'Soup',
  description: null,
  servings: 2,
  prepMinutes: null,
  cookMinutes: null,
  recipeType: ['DINNER'],
  sourceUrl: null,
  sourceNote: null,
  notes: null,
  ingredients: [],
  steps: [{ sortOrder: 0, text: 'Simmer.' }],
};

describe('computeRecipeHash', () => {
  it('still hashes a single meal type the way 0.6.0 stored it', () => {
    // Spelled out, not rebuilt from the code under test: this is the exact text
    // behind hashes already in people's databases.
    const asStored =
      '{"title":"Soup","description":null,"servings":2,"prepMinutes":null,' +
      '"cookMinutes":null,"recipeType":"DINNER","sourceUrl":null,"sourceNote":null,' +
      '"notes":null,"ingredients":[],"steps":["Simmer."]}';
    expect(computeRecipeHash(base)).toBe(createHash('sha256').update(asStored).digest('hex'));
  });

  it('ignores the order several meal types were picked in', () => {
    expect(computeRecipeHash({ ...base, recipeType: ['LUNCH', 'DINNER'] })).toBe(
      computeRecipeHash({ ...base, recipeType: ['DINNER', 'LUNCH'] }),
    );
  });

  it('tells one meal type from several', () => {
    expect(computeRecipeHash({ ...base, recipeType: ['DINNER', 'LUNCH'] })).not.toBe(
      computeRecipeHash(base),
    );
  });
});
