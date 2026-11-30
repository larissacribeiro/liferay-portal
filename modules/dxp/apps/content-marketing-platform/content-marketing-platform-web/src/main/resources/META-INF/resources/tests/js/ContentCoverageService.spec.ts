/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {toMatrixData} from '../../js/components/content_gap_matrix/services/ContentCoverageService';
import {
	FUNNEL_STAGE_VOCABULARY,
	PERSONAS_VOCABULARY,
} from '../../js/components/content_gap_matrix/services/fixtures';
import {UNCATEGORIZED_ID} from '../../js/components/content_gap_matrix/types';

const AXES = {
	columnVocabulary: FUNNEL_STAGE_VOCABULARY,
	rowVocabulary: PERSONAS_VOCABULARY,
};

describe('toMatrixData', () => {
	it('appends the localized sentinels after the real categories, preserving order', () => {
		const matrixData = toMatrixData(
			{
				assetCount: 0,
				columnCategories: [
					{externalReferenceCode: 'F1', id: 50001, name: 'Awareness'},
					{externalReferenceCode: 'F2', id: 50002, name: 'Decision'},
				],
				contentCoverageEntries: [],
				rowCategories: [
					{externalReferenceCode: 'P1', id: 40001, name: 'Champion'},
				],
			},
			AXES
		);

		expect(matrixData.rows.map((term) => term.id)).toEqual([
			'40001',
			UNCATEGORIZED_ID,
		]);
		expect(matrixData.columns.map((term) => term.id)).toEqual([
			'50001',
			'50002',
			UNCATEGORIZED_ID,
		]);
	});

	it('maps the uncategorized bucket (-1), and any missing id, to the sentinel axes', () => {
		const matrixData = toMatrixData(
			{
				assetCount: 6,
				columnCategories: [],
				contentCoverageEntries: [
					{
						assetCount: 5,
						columnCategoryId: 50001,
						rowCategoryId: 40001,
					},
					{assetCount: 2, columnCategoryId: 50001, rowCategoryId: -1},
					{
						assetCount: 1,
						columnCategoryId: null,
						rowCategoryId: null,
					},
				],
				rowCategories: [],
			},
			AXES
		);

		expect(matrixData.cells).toEqual([
			{columnId: '50001', rowId: '40001', totalCount: 5},
			{columnId: '50001', rowId: UNCATEGORIZED_ID, totalCount: 2},
			{
				columnId: UNCATEGORIZED_ID,
				rowId: UNCATEGORIZED_ID,
				totalCount: 1,
			},
		]);
		expect(matrixData.totalAssetCount).toBe(6);
	});

	it('names the sentinels after the vocabulary of each axis', () => {
		const matrixData = toMatrixData({}, AXES);

		expect(matrixData.cells).toEqual([]);
		expect(matrixData.columns).toEqual([
			expect.objectContaining({
				id: UNCATEGORIZED_ID,
				uncategorized: true,
			}),
		]);
		expect(matrixData.rows).toEqual([
			expect.objectContaining({
				id: UNCATEGORIZED_ID,
				uncategorized: true,
			}),
		]);
		expect(matrixData.totalAssetCount).toBe(0);
	});

	it('names the sentinels after the vocabulary of each axis only when LPD-101486 is enabled', () => {
		expect(toMatrixData({}, AXES).columns[0].name).toBe('no-funnel');
		expect(toMatrixData({}, AXES).rows[0].name).toBe('no-persona');

		Liferay.FeatureFlags['LPD-101486'] = true;

		expect(toMatrixData({}, AXES).columns[0].name).toBe('no-x');
		expect(toMatrixData({}, AXES).rows[0].name).toBe('no-x');

		Liferay.FeatureFlags['LPD-101486'] = false;
	});
});
