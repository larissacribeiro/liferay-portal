/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import '@testing-library/jest-dom';
import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import React from 'react';

import ContentGapMatrixCard from '../../js/components/content_gap_matrix/ContentGapMatrixCard';
import {ContentCoverageServiceImpl} from '../../js/components/content_gap_matrix/services/ContentCoverageService';
import {
	EMPTY_MATRIX,
	FUNNEL_STAGE_VOCABULARY,
	NO_FUNNEL_STAGE,
	NO_PERSONA,
	PARTIAL_COVERAGE_MATRIX,
	PERSONAS_VOCABULARY,
} from '../../js/components/content_gap_matrix/services/fixtures';
import {MatrixData} from '../../js/components/content_gap_matrix/types';

const INDUSTRY_VOCABULARY = {
	externalReferenceCode: 'INDUSTRY',
	id: 30003,
	internal: false,
	name: 'Industry',
};

const UNCONFIGURED_MATRIX: MatrixData = {
	...EMPTY_MATRIX,
	columns: [NO_FUNNEL_STAGE],
	rows: [NO_PERSONA],
};

const VOCABULARIES = [
	PERSONAS_VOCABULARY,
	FUNNEL_STAGE_VOCABULARY,
	INDUSTRY_VOCABULARY,
];

jest.mock('@liferay/frontend-js-state-web/react', () => ({
	useLiferayState: () => [{filters: []}, jest.fn()],
}));

describe('ContentGapMatrixCard', () => {
	let getMatrixSpy: jest.SpyInstance;

	beforeEach(() => {
		Liferay.FeatureFlags['LPD-101486'] = true;

		getMatrixSpy = jest
			.spyOn(ContentCoverageServiceImpl, 'getMatrix')
			.mockResolvedValue(PARTIAL_COVERAGE_MATRIX);
	});

	afterEach(() => {
		Liferay.FeatureFlags['LPD-101486'] = false;

		getMatrixSpy.mockRestore();
	});

	it('hides the axis selectors, the new title and the legend when LPD-101486 is disabled', async () => {
		Liferay.FeatureFlags['LPD-101486'] = false;

		render(
			<ContentGapMatrixCard
				assetFDSId="fdsId"
				cmpProjectObjectEntryId="123"
				cmpProjectObjectEntryTitle="Project"
				vocabularies={VOCABULARIES}
			/>
		);

		await waitFor(() => {
			expect(getMatrixSpy).toHaveBeenCalled();
		});

		expect(
			screen.queryByRole('button', {name: 'rows: Personas'})
		).not.toBeInTheDocument();
		expect(screen.queryByText('asset-inventory')).not.toBeInTheDocument();
		expect(screen.queryByText('fewer')).not.toBeInTheDocument();
	});

	it('loads the matrix with Personas as rows and Funnel Stage as columns by default', async () => {
		render(
			<ContentGapMatrixCard
				assetFDSId="fdsId"
				cmpProjectObjectEntryId="123"
				cmpProjectObjectEntryTitle="Project"
				vocabularies={VOCABULARIES}
			/>
		);

		await waitFor(() => {
			expect(getMatrixSpy).toHaveBeenCalledWith('123', {
				columnVocabulary: FUNNEL_STAGE_VOCABULARY,
				rowVocabulary: PERSONAS_VOCABULARY,
			});
		});

		expect(
			screen.getByRole('button', {name: 'rows: Personas'})
		).toBeInTheDocument();
		expect(
			screen.getByRole('button', {name: 'columns: Funnel Stage'})
		).toBeInTheDocument();
	});

	it('reloads the matrix with the vocabulary selected for the rows', async () => {
		render(
			<ContentGapMatrixCard
				assetFDSId="fdsId"
				cmpProjectObjectEntryId="123"
				cmpProjectObjectEntryTitle="Project"
				vocabularies={VOCABULARIES}
			/>
		);

		fireEvent.click(screen.getByRole('button', {name: 'rows: Personas'}));

		const [rowsIndustryItem] = await screen.findAllByText('Industry');

		fireEvent.click(rowsIndustryItem);

		await waitFor(() => {
			expect(getMatrixSpy).toHaveBeenLastCalledWith('123', {
				columnVocabulary: FUNNEL_STAGE_VOCABULARY,
				rowVocabulary: INDUSTRY_VOCABULARY,
			});
		});
	});

	it('shows the legend below the matrix', async () => {
		render(
			<ContentGapMatrixCard
				assetFDSId="fdsId"
				cmpProjectObjectEntryId="123"
				cmpProjectObjectEntryTitle="Project"
				vocabularies={VOCABULARIES}
			/>
		);

		expect(await screen.findByText('critical-gap')).toBeInTheDocument();
		expect(screen.getByText('fewer')).toBeInTheDocument();
		expect(screen.getByText('more')).toBeInTheDocument();
	});

	it('shows the unconfigured state with the edit project button when the project has no personas or funnel stages', async () => {
		getMatrixSpy.mockResolvedValue(UNCONFIGURED_MATRIX);

		render(
			<ContentGapMatrixCard
				assetFDSId="fdsId"
				cmpProjectObjectEntryId="123"
				cmpProjectObjectEntryTitle="Project"
				editProjectURL="/edit-project"
				vocabularies={VOCABULARIES}
			/>
		);

		expect(
			(
				await screen.findByText(
					'no-personas-or-funnel-stages-configured'
				)
			).closest('.c-empty-state')
		).toHaveClass('c-empty-state-sm');
		expect(screen.getByText('edit-project')).toBeInTheDocument();
	});

	it('swaps the vocabularies of the rows and the columns', async () => {
		render(
			<ContentGapMatrixCard
				assetFDSId="fdsId"
				cmpProjectObjectEntryId="123"
				cmpProjectObjectEntryTitle="Project"
				vocabularies={VOCABULARIES}
			/>
		);

		fireEvent.click(screen.getByRole('button', {name: 'swap-axis'}));

		await waitFor(() => {
			expect(getMatrixSpy).toHaveBeenLastCalledWith('123', {
				columnVocabulary: PERSONAS_VOCABULARY,
				rowVocabulary: FUNNEL_STAGE_VOCABULARY,
			});
		});
	});
});
