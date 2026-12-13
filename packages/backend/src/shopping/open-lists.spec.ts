import { ItemSource, UnitKind, type UnitDef } from '@kitchen/shared-types';

import { readOpenLists, type OpenListRow } from './open-lists';

const GRAM: UnitDef = { id: 1, name: 'gram', kind: UnitKind.MASS, toBaseFactor: '1' };
const CUP: UnitDef = { id: 3, name: 'cup', kind: UnitKind.VOLUME, toBaseFactor: '236.5882365' };
const FLOUR = 10;
const MONDAY = 1;
const TUESDAY = 2;
const WEDNESDAY = 3;

function row(overrides: Partial<OpenListRow> = {}): OpenListRow {
  return {
    id: 1,
    ingredientId: FLOUR,
    quantity: '500',
    unit: GRAM,
    physicals: {},
    source: ItemSource.RECIPE,
    sourcePlannedMealId: null,
    unconvertible: false,
    ...overrides,
  };
}

describe('readOpenLists', () => {
  it('never counts a line from a chosen recipe against other demand', () => {
    const open = readOpenLists([[row()]], new Set());
    expect(open.forDemand.size).toBe(0);
    expect(open.pantrySpokenFor.has(FLOUR)).toBe(true);
  });

  it('counts lines generated for the same planned meals', () => {
    const open = readOpenLists([[row({ sourcePlannedMealId: MONDAY })]], new Set([MONDAY, TUESDAY]));
    expect(open.forDemand.get(FLOUR)?.total.toString()).toBe('500');
    expect(open.pantrySpokenFor.has(FLOUR)).toBe(false);
  });

  it('counts nothing from a list that also covers a meal outside this plan', () => {
    const open = readOpenLists(
      [
        [
          row({ sourcePlannedMealId: MONDAY }),
          row({ id: 2, ingredientId: 11, sourcePlannedMealId: WEDNESDAY }),
        ],
      ],
      new Set([MONDAY, TUESDAY]),
    );
    expect(open.forDemand.size).toBe(0);
  });

  it('does not let a manual line or a top-up claim the pantry', () => {
    const open = readOpenLists(
      [[row({ source: ItemSource.MANUAL }), row({ id: 2, source: ItemSource.PAR })]],
      new Set(),
    );
    expect(open.pantrySpokenFor.size).toBe(0);
  });

  it('offers every open line to the par check', () => {
    const open = readOpenLists([[row()], [row({ id: 2, source: ItemSource.MANUAL })]], new Set());
    expect(open.forPars.get(FLOUR)?.total.toString()).toBe('1000');
  });

  it('says so when lines cannot be totalled, rather than leaving some out', () => {
    const open = readOpenLists([[row(), row({ id: 2, unit: CUP })]], new Set());
    expect(open.forPars.get(FLOUR)).toBeNull();
  });
});
