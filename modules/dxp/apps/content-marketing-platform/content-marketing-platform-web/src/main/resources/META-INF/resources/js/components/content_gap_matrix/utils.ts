/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {MatrixCell, MatrixData, TaxonomyTerm} from './types';

export const CELL_TIER_COUNT = 4;

/**
 * Indexes the cells by getCellKey so the grid can read a cell's count in
 * constant time instead of scanning the list for every row/column pair.
 */
export function buildCountsByCellKey(cells: MatrixCell[]): Map<string, number> {
	const lookup = new Map<string, number>();

	cells.forEach((cell) =>
		lookup.set(getCellKey(cell.rowId, cell.columnId), cell.totalCount)
	);

	return lookup;
}

/**
 * Percentage of the real row/column combinations that hold at least one asset. The uncategorized sentinels are excluded, so this reflects real
 * coverage only.
 */
export function computeCoveragePercentage(data: MatrixData): number {
	const realCombinations = countRealCombinations(data);

	if (realCombinations === 0) {
		return 0;
	}

	return Math.round((countFilledRealCells(data) / realCombinations) * 100);
}

/**
 * Real row/column combinations with no assets. The uncategorized
 * sentinel row and column are excluded: an empty sentinel cell is not a
 * coverage gap.
 */
export function countCriticalGaps(data: MatrixData): number {
	return countRealCombinations(data) - countFilledRealCells(data);
}

function countFilledRealCells(data: MatrixData): number {
	return getRealCells(data).filter((cell) => cell.totalCount > 0).length;
}

function countRealCombinations(data: MatrixData): number {
	const columnCount = data.columns.filter((term) => !isSentinel(term)).length;
	const rowCount = data.rows.filter((term) => !isSentinel(term)).length;

	return columnCount * rowCount;
}

/**
 * Composite key for a row/column cell.
 */
export function getCellKey(rowId: string, columnId: string): string {
	return `${rowId}:${columnId}`;
}

/**
 * Maps the count to a fill tier relative to the busiest real
 * cell, so the scale auto-fits any project
 */
export function getCellTier(count: number, maxRealCount: number): number {
	if (count <= 0 || maxRealCount <= 0) {
		return 0;
	}

	const intensity = Math.min(1, count / maxRealCount);

	return Math.ceil(intensity * CELL_TIER_COUNT);
}

/**
 * Highest asset count among the real cells, which sets the top
 * of the color scale. Sentinels are excluded so a large uncategorized bucket
 * cannot wash out the intensity of the real grid.
 */
export function getMaxRealCount(data: MatrixData): number {
	return getRealCells(data).reduce(
		(max, cell) => Math.max(max, cell.totalCount),
		0
	);
}

/**
 * The cells for real row/column combinations, excluding the uncategorized
 * sentinels of both axes.
 */
function getRealCells(data: MatrixData): MatrixCell[] {
	const sentinelColumnIds = getSentinelIds(data.columns);
	const sentinelRowIds = getSentinelIds(data.rows);

	return data.cells.filter((cell) =>
		isRealCell(cell, sentinelRowIds, sentinelColumnIds)
	);
}

function getSentinelIds(terms: TaxonomyTerm[]): Set<string> {
	return new Set(terms.filter(isSentinel).map((term) => term.id));
}

function isRealCell(
	cell: MatrixCell,
	sentinelRowIds: Set<string>,
	sentinelColumnIds: Set<string>
): boolean {
	return (
		!sentinelRowIds.has(cell.rowId) && !sentinelColumnIds.has(cell.columnId)
	);
}

export function isSentinel(term: TaxonomyTerm): boolean {
	return Boolean(term.uncategorized);
}
