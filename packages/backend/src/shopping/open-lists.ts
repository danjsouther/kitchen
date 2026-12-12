/**
 * What the household's open shopping lists mean for the next one.
 *
 * A line on an open list is not spare stock: it is normally there because some
 * recipe needs it. Treating 500 g of flour bought for one recipe as available
 * to the next is how a list comes up short, so a line only counts against new
 * demand when it was generated for that *same* demand — regenerating a week, or
 * splitting it across two stores.
 *
 * Where it is unclear whose a line is, it is not counted. That over-buys, which
 * is the safe direction here for the reason given on `generateProposal`.
 */

import { ItemSource, type IngredientPhysicals, type UnitDef } from '@kitchen/shared-types';
import type Decimal from 'decimal.js';

import { balanceFor, type BalanceLot } from '../pantry/pantry-balance';
import type { OnLists, OpenLists } from './shopping-generation';

export interface OpenListRow {
  id: number;
  ingredientId: number;
  quantity: Decimal.Value;
  unit: UnitDef;
  physicals: IngredientPhysicals;
  source: ItemSource;
  sourcePlannedMealId: number | null;
  unconvertible: boolean;
}

/**
 * @param lists one array of rows per ACTIVE list
 * @param plannedMealIds the meals being shopped for; empty when demand comes
 *   from chosen recipes, which no existing line can have been generated for
 */
export function readOpenLists(
  lists: ReadonlyArray<readonly OpenListRow[]>,
  plannedMealIds: ReadonlySet<number>,
): OpenLists {
  const sameMeals: OpenListRow[] = [];
  const spokenFor = new Set<number>();

  for (const rows of lists) {
    // A row records only the *first* meal it was for, though its quantity may
    // cover several. So a list is matched as a whole: if any of it was for a
    // meal outside this plan, any row might partly be too.
    const meals = rows.flatMap((row) => row.sourcePlannedMealId ?? []);
    const samePlan = meals.length > 0 && meals.every((id) => plannedMealIds.has(id));

    for (const row of rows) {
      // Kept apart by the generator because it would not convert, and so
      // neither counted against demand nor drawn from the pantry.
      if (row.unconvertible) continue;

      if (samePlan && row.sourcePlannedMealId !== null) sameMeals.push(row);
      else if (row.source === ItemSource.RECIPE) spokenFor.add(row.ingredientId);
    }
  }

  const forDemand = totals(sameMeals);
  // A recipe line exists only because its recipe needed more than the pantry
  // held, so that recipe has already claimed all of the stock. The same plan's
  // own lines are the exception: there the pantry is being counted for the same
  // meals it was counted for last time.
  for (const id of forDemand.keys()) spokenFor.delete(id);

  return { forDemand, forPars: totals(lists.flat()), pantrySpokenFor: spokenFor };
}

function totals(rows: readonly OpenListRow[]): Map<number, OnLists> {
  const grouped = new Map<number, OpenListRow[]>();
  for (const row of rows) {
    const group = grouped.get(row.ingredientId);
    if (group) group.push(row);
    else grouped.set(row.ingredientId, [row]);
  }

  const result = new Map<number, OnLists>();
  for (const [ingredientId, group] of grouped) {
    const lots: BalanceLot[] = group.map(({ id, quantity, unit }) => ({ id, quantity, unit }));
    const { total, unit, unconvertible } = balanceFor(lots, group[0].physicals);

    // A total that is missing some of its lines is as unknown as no total.
    const countable = total !== null && unit !== null && unconvertible.length === 0;
    if (!countable) result.set(ingredientId, null);
    else if (total.gt(0)) result.set(ingredientId, { total, unit });
  }
  return result;
}
