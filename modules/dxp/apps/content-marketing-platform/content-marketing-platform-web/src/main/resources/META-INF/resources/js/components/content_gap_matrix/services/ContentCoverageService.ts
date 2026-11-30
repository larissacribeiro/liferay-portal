/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {fetch} from 'frontend-js-web';

import {
	MatrixData,
	MatrixVocabulary,
	TaxonomyTerm,
	UNCATEGORIZED_ID,
	getUncategorizedTerm,
} from '../types';

export interface ContentCoverageAxes {
	columnVocabulary: MatrixVocabulary;
	rowVocabulary: MatrixVocabulary;
}

export interface ContentCoverageService {
	getMatrix(
		cmpProjectObjectEntryId: string,
		axes: ContentCoverageAxes
	): Promise<MatrixData>;
}

interface ContentCoverageCategoryResponse {
	description?: string;
	externalReferenceCode: string;
	id: number;
	name: string;
}

interface ContentCoverageEntryResponse {
	assetCount: number;
	columnCategoryId: number | null;
	rowCategoryId: number | null;
}

interface ContentCoverageResponse {
	assetCount?: number;
	columnCategories?: ContentCoverageCategoryResponse[];
	contentCoverageEntries?: ContentCoverageEntryResponse[];
	rowCategories?: ContentCoverageCategoryResponse[];
}

function toTaxonomyTerm(term: ContentCoverageCategoryResponse): TaxonomyTerm {
	return {
		description: term.description,
		externalReferenceCode: term.externalReferenceCode,
		id: String(term.id),
		name: term.name,
	};
}

/**
 * Adapts the REST response to MatrixData. The endpoint returns the real
 * categories of each axis plus cells keyed by numeric category id, using
 * UNCATEGORIZED_ID (-1) for the uncategorized "other" bucket and omitting
 * zero-count cells (the grid defaults a missing cell to 0). This appends the
 * localized sentinel terms (which reuse that id) so those cells land in the
 * "No <vocabulary>" row / column; a missing id defensively falls back to the
 * same sentinel.
 */
export function toMatrixData(
	response: ContentCoverageResponse,
	{columnVocabulary, rowVocabulary}: ContentCoverageAxes
): MatrixData {
	return {
		cells: (response.contentCoverageEntries ?? []).map((entry) => ({
			columnId: String(entry.columnCategoryId ?? UNCATEGORIZED_ID),
			rowId: String(entry.rowCategoryId ?? UNCATEGORIZED_ID),
			totalCount: entry.assetCount,
		})),
		columns: [
			...(response.columnCategories ?? []).map(toTaxonomyTerm),
			getUncategorizedTerm(columnVocabulary),
		],
		rows: [
			...(response.rowCategories ?? []).map(toTaxonomyTerm),
			getUncategorizedTerm(rowVocabulary),
		],
		totalAssetCount: response.assetCount ?? 0,
	};
}

/**
 * Real implementation for the headless-cmp content-coverage endpoint
 * (LPD-96935).
 */
export const ContentCoverageServiceImpl: ContentCoverageService = {
	async getMatrix(
		cmpProjectObjectEntryId: string,
		axes: ContentCoverageAxes
	): Promise<MatrixData> {
		const searchParams = new URLSearchParams({
			columnVocabularyId: String(axes.columnVocabulary.id),
			rowVocabularyId: String(axes.rowVocabulary.id),
		});

		const response = await fetch(
			`/o/headless-cmp/v1.0/projects/${cmpProjectObjectEntryId}/content-coverage?${searchParams}`
		);

		if (!response.ok) {
			throw new Error(
				`Unable to load content coverage for project ${cmpProjectObjectEntryId}`
			);
		}

		return toMatrixData(await response.json(), axes);
	},
};
