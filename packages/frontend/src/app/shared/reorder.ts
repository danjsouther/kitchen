/** Moving rows about in a list, for the recipe screens. Never mutates its input. */

export function moveRow<T>(rows: readonly T[], from: number, to: number): T[] {
  const moved = [...rows];
  if (from === to || !(from in rows) || !(to in rows)) return moved;
  moved.splice(to, 0, ...moved.splice(from, 1));
  return moved;
}

/**
 * Moves a row and settles which group ("For the sauce") it is in afterwards.
 *
 * Groups are only runs of neighbours sharing a label, so a row that kept its
 * old label in the middle of another group would split that group in two and
 * print its heading twice. It keeps its label while it still touches its own
 * group, and otherwise joins the one it landed in.
 */
export function moveGroupedRow<T extends { groupLabel: string }>(
  rows: readonly T[],
  from: number,
  to: number,
): T[] {
  const moved = moveRow(rows, from, to);
  if (from === to || !(from in rows) || !(to in rows)) return moved;

  const row = moved[to];
  const above = moved[to - 1]?.groupLabel;
  const below = moved[to + 1]?.groupLabel;
  if (row.groupLabel !== above && row.groupLabel !== below) {
    moved[to] = { ...row, groupLabel: above ?? below ?? row.groupLabel };
  }
  return moved;
}

/**
 * The sub-heading to print above a row, or "" for none.
 *
 * Only where the group changes, so a run of lines under "For the sauce" gets
 * one heading rather than one each.
 */
export function groupHeadingAt(
  rows: readonly { groupLabel: string }[],
  index: number,
): string {
  const current = rows[index]?.groupLabel ?? "";
  return current === (rows[index - 1]?.groupLabel ?? "") ? "" : current;
}
