/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {
	IBaseFilterState,
	IFDSState,
	getOrCreateFDSAtom,
} from '@liferay/frontend-data-set-web';
import {useLiferayState} from '@liferay/frontend-js-state-web/react';
import {useCallback, useMemo} from 'react';

import {
	MatrixData,
	MatrixVocabulary,
	TaxonomyTerm,
	UNCATEGORIZED_ID,
	getAxisLabel,
} from './types';
import {isSentinel} from './utils';

/**
 * The related-assets data set's matrix axis category filters. The matrix writes
 * the row and the column category to these as SEPARATE filters so their clauses
 * are AND'd — a cell then matches only the assets tagged with the row category
 * AND the column category, even when both axes show the same vocabulary. Values
 * within a single filter are OR'd, so the combined "taxonomyCategoryIds" filter
 * cannot express the AND; the matrix leaves it untouched for manual filtering.
 * Each axis has one filter for public vocabularies and one for internal ones,
 * since the search index keeps their categories in separate fields.
 */
const COLUMN_FILTER_IDS = {
	internal: 'cmpColumnInternalCategoryIds',
	public: 'cmpColumnCategoryIds',
};

const ROW_FILTER_IDS = {
	internal: 'cmpRowInternalCategoryIds',
	public: 'cmpRowCategoryIds',
};

const AXIS_FILTER_IDS = [
	...Object.values(COLUMN_FILTER_IDS),
	...Object.values(ROW_FILTER_IDS),
];

function getFDSFilterId(
	fdsFilterIds: {internal: string; public: string},
	vocabulary: MatrixVocabulary
): string {
	return vocabulary.internal ? fdsFilterIds.internal : fdsFilterIds.public;
}

type FDSFilterSelectedData = {
	exclude: boolean;
	selectedItems: Array<{label?: string; value: string}>;
};

function getRealTerms(terms: TaxonomyTerm[]): TaxonomyTerm[] {
	return terms.filter((term) => !isSentinel(term));
}

/**
 * The data set's selection for one axis of the matrix. A real term filters the
 * assets down to that category; an uncategorized sentinel instead EXCLUDES every
 * real term of its axis, which the data set turns into "has none of these
 * categories" — the same query the content-coverage endpoint aggregates the
 * uncategorized bucket with. Null when the axis holds no real term, in which
 * case its filter is deactivated rather than left active with nothing to match.
 */
function getFDSFilterSelectedData(
	clickedTerm: TaxonomyTerm,
	axisTerms: TaxonomyTerm[]
): FDSFilterSelectedData | null {
	if (!isSentinel(clickedTerm)) {
		return {
			exclude: false,
			selectedItems: [{label: clickedTerm.name, value: clickedTerm.id}],
		};
	}

	const realTerms = getRealTerms(axisTerms);

	if (!realTerms.length) {
		return null;
	}

	return {
		exclude: true,
		selectedItems: realTerms.map((realTerm) => ({
			label: realTerm.name,
			value: realTerm.id,
		})),
	};
}

/**
 * The term id one axis of the matrix is filtered by, mirroring what
 * getFDSFilterSelectedData writes. Anything else the user set up by hand in the
 * data set's own filter menu — several terms at once, a partial exclusion —
 * matches no single cell and reads as null.
 */
function getFDSFilteredTermId(
	fdsFilters: readonly IBaseFilterState[],
	fdsFilterId: string,
	axisTerms: TaxonomyTerm[]
): string | null {
	const fdsFilter = fdsFilters.find(
		(currentFDSFilter) => currentFDSFilter.id === fdsFilterId
	);

	if (!fdsFilter?.active) {
		return null;
	}

	const selectedData = fdsFilter.selectedData as
		| FDSFilterSelectedData
		| undefined;

	const selectedItems = selectedData?.selectedItems ?? [];

	if (selectedData?.exclude) {
		const realTerms = getRealTerms(axisTerms);

		if (
			realTerms.length &&
			realTerms.length === selectedItems.length &&
			realTerms.every((realTerm) =>
				selectedItems.some(
					(selectedItem) => String(selectedItem.value) === realTerm.id
				)
			)
		) {
			return UNCATEGORIZED_ID;
		}

		return null;
	}

	if (selectedItems.length !== 1) {
		return null;
	}

	return String(selectedItems[0].value);
}

function deactivateFDSFilter(fdsFilter: IBaseFilterState): IBaseFilterState {
	return {
		...fdsFilter,
		active: false,
		odataFilterString: undefined,
		selectedData: undefined,
	};
}

/**
 * Bridges the matrix to the project's asset data set: it writes to the data
 * set's own state atom, resolved by its id, and reads back which categories are
 * filtered so the matrix can highlight the selected cell.
 */
export function useAssetFDSFilter(
	assetFDSId: string,
	data: MatrixData,
	{
		columnVocabulary,
		rowVocabulary,
	}: {columnVocabulary: MatrixVocabulary; rowVocabulary: MatrixVocabulary}
): {

	/**
	 * Filters the project's asset data set by a row and a column category.
	 */
	applyFilter: (row: TaxonomyTerm, column: TaxonomyTerm) => void;

	/**
	 * The filtered column's category id, UNCATEGORIZED_ID when the filter
	 * excludes every category of the column axis, or null when the data set is
	 * not filtered to a single cell.
	 */
	filteredColumnId: string | null;

	filteredRowId: string | null;
} {
	const assetFDSAtom = useMemo(
		() => getOrCreateFDSAtom({fdsName: assetFDSId}),
		[assetFDSId]
	);

	const [assetFDSState, setAssetFDSState] =
		useLiferayState<IFDSState>(assetFDSAtom);

	const columnFDSFilterId = getFDSFilterId(
		COLUMN_FILTER_IDS,
		columnVocabulary
	);
	const rowFDSFilterId = getFDSFilterId(ROW_FILTER_IDS, rowVocabulary);

	const applyFilter = useCallback(
		(row: TaxonomyTerm, column: TaxonomyTerm) => {
			const fdsFilterValuesByFDSFilterId = new Map([
				[
					columnFDSFilterId,
					{
						label: getAxisLabel(columnVocabulary),
						selectedData: getFDSFilterSelectedData(
							column,
							data.columns
						),
					},
				],
				[
					rowFDSFilterId,
					{
						label: getAxisLabel(rowVocabulary),
						selectedData: getFDSFilterSelectedData(row, data.rows),
					},
				],
			]);

			setAssetFDSState({
				...assetFDSState,
				filters: (assetFDSState?.filters ?? []).map(
					(fdsFilter: IBaseFilterState) => {
						const fdsFilterValues =
							fdsFilterValuesByFDSFilterId.get(fdsFilter.id);

						if (!fdsFilterValues) {
							return AXIS_FILTER_IDS.includes(fdsFilter.id)
								? deactivateFDSFilter(fdsFilter)
								: fdsFilter;
						}

						const {label, selectedData} = fdsFilterValues;

						if (!selectedData) {
							return deactivateFDSFilter(fdsFilter);
						}

						return {
							...fdsFilter,
							active: true,
							label,
							selectedData,
						};
					}
				),
			});
		},
		[
			assetFDSState,
			columnFDSFilterId,
			columnVocabulary,
			data,
			rowFDSFilterId,
			rowVocabulary,
			setAssetFDSState,
		]
	);

	const fdsFilters = assetFDSState?.filters ?? [];

	const filteredColumnId = getFDSFilteredTermId(
		fdsFilters,
		columnFDSFilterId,
		data.columns
	);

	const filteredRowId = getFDSFilteredTermId(
		fdsFilters,
		rowFDSFilterId,
		data.rows
	);

	return {applyFilter, filteredColumnId, filteredRowId};
}

/**
 * Deactivates both axis filters of the project's asset data set. Used when an
 * axis switches to another vocabulary, since the filtered categories no longer
 * belong to the matrix.
 */
export function useClearAssetFDSFilter(assetFDSId: string): () => void {
	const assetFDSAtom = useMemo(
		() => getOrCreateFDSAtom({fdsName: assetFDSId}),
		[assetFDSId]
	);

	const [assetFDSState, setAssetFDSState] =
		useLiferayState<IFDSState>(assetFDSAtom);

	return useCallback(() => {
		const fdsFilters = assetFDSState?.filters ?? [];

		const isActiveAxisFDSFilter = (fdsFilter: IBaseFilterState) =>
			fdsFilter.active && AXIS_FILTER_IDS.includes(fdsFilter.id);

		if (!fdsFilters.some(isActiveAxisFDSFilter)) {
			return;
		}

		setAssetFDSState({
			...assetFDSState,
			filters: fdsFilters.map((fdsFilter: IBaseFilterState) =>
				isActiveAxisFDSFilter(fdsFilter)
					? deactivateFDSFilter(fdsFilter)
					: fdsFilter
			),
		});
	}, [assetFDSState, setAssetFDSState]);
}
