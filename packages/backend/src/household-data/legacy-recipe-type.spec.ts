import { readExportedRecipeType } from './legacy-recipe-type';

describe('readExportedRecipeType', () => {
  it('reads the list written today', () => {
    expect(readExportedRecipeType(['BREAKFAST', 'LUNCH'])).toEqual(['BREAKFAST', 'LUNCH']);
  });

  it('reads the single value 0.6.0 wrote', () => {
    expect(readExportedRecipeType('DINNER')).toEqual(['DINNER']);
  });

  it('falls back to ANY for files older than meal types', () => {
    expect(readExportedRecipeType(undefined)).toEqual(['ANY']);
  });
});
