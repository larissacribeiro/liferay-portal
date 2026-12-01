/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import '@testing-library/jest-dom';
import {render} from '@testing-library/react';
import React from 'react';

import Categorization from '../../js/components/project/Categorization';

beforeEach(() => {
	global.fetch = jest.fn().mockResolvedValue({
		json: () => Promise.resolve({id: 42}),
	} as Response);
});

const mockPersonas = [
	{id: 1, name: 'Decision Maker'},
	{id: 2, name: 'Champion'},
];

const mockFunnelStages = [
	{id: 3, name: 'Awareness'},
	{id: 4, name: 'Consideration'},
];

const mockIndustries = [{id: 5, name: 'Public Sector'}];

const mockVocabularies = [
	{
		externalReferenceCode: 'L_CMP_PERSONAS',
		id: 101,
		name: 'Personas',
		selectedCategories: mockPersonas,
	},
	{
		externalReferenceCode: 'L_CMP_FUNNEL_STAGE',
		id: 102,
		name: 'Funnel Stage',
		selectedCategories: mockFunnelStages,
	},
	{
		externalReferenceCode: 'INDUSTRY',
		id: 103,
		name: 'Industry',
		selectedCategories: mockIndustries,
	},
];

describe('Categorization', () => {
	it('renders the categorization header', () => {
		const {getByText} = render(
			<Categorization
				cmsGroupId={0}
				funnelStagesVocabularyERC="L_CMP_FUNNEL_STAGE"
				hasUpdatePermission={true}
				objectEntryKeywords={[]}
				personasVocabularyERC="L_CMP_PERSONAS"
				selectedFunnelStageCategories={[]}
				selectedPersonaCategories={[]}
			/>
		);

		expect(getByText('categorization')).toBeInTheDocument();
	});

	it('renders initial persona and funnel stage categories as chips', () => {
		const {getByText} = render(
			<Categorization
				cmsGroupId={0}
				funnelStagesVocabularyERC="L_CMP_FUNNEL_STAGE"
				hasUpdatePermission={true}
				objectEntryKeywords={[]}
				personasVocabularyERC="L_CMP_PERSONAS"
				selectedFunnelStageCategories={mockFunnelStages}
				selectedPersonaCategories={mockPersonas}
			/>
		);

		expect(getByText('Decision Maker')).toBeInTheDocument();
		expect(getByText('Champion')).toBeInTheDocument();
		expect(getByText('Awareness')).toBeInTheDocument();
		expect(getByText('Consideration')).toBeInTheDocument();
	});

	it('renders one hidden input per category ID from both selectors', () => {
		const {container} = render(
			<Categorization
				cmsGroupId={0}
				funnelStagesVocabularyERC="L_CMP_FUNNEL_STAGE"
				hasUpdatePermission={true}
				objectEntryKeywords={[]}
				personasVocabularyERC="L_CMP_PERSONAS"
				selectedFunnelStageCategories={mockFunnelStages}
				selectedPersonaCategories={mockPersonas}
			/>
		);

		const hiddenInputs = container.querySelectorAll(
			'input[name="assetCategoryIds"]'
		);

		expect(hiddenInputs).toHaveLength(4);

		const values = Array.from(hiddenInputs).map(
			(input) => (input as HTMLInputElement).value
		);

		expect(values).toEqual(['1', '2', '3', '4']);
	});

	it('renders no hidden inputs when no categories are selected', () => {
		const {container} = render(
			<Categorization
				cmsGroupId={0}
				funnelStagesVocabularyERC="L_CMP_FUNNEL_STAGE"
				hasUpdatePermission={true}
				objectEntryKeywords={[]}
				personasVocabularyERC="L_CMP_PERSONAS"
				selectedFunnelStageCategories={[]}
				selectedPersonaCategories={[]}
			/>
		);

		const hiddenInputs = container.querySelectorAll(
			'input[name="assetCategoryIds"]'
		);

		expect(hiddenInputs).toHaveLength(0);
	});

	it('ignores the project vocabularies when LPD-101486 is disabled', () => {
		const {getByText, queryByText} = render(
			<Categorization
				cmsGroupId={0}
				funnelStagesVocabularyERC="L_CMP_FUNNEL_STAGE"
				hasUpdatePermission={true}
				objectEntryKeywords={[]}
				personasVocabularyERC="L_CMP_PERSONAS"
				selectedFunnelStageCategories={[]}
				selectedPersonaCategories={[]}
				vocabularies={mockVocabularies}
			/>
		);

		expect(getByText('personas')).toBeInTheDocument();
		expect(getByText('funnel-stages')).toBeInTheDocument();
		expect(queryByText('Industry')).not.toBeInTheDocument();
		expect(queryByText('Public Sector')).not.toBeInTheDocument();
	});

	describe('when LPD-101486 is enabled', () => {
		beforeEach(() => {
			Liferay.FeatureFlags['LPD-101486'] = true;
		});

		afterEach(() => {
			Liferay.FeatureFlags['LPD-101486'] = false;
		});

		it('renders one field per vocabulary available to the project', () => {
			const {getByText} = render(
				<Categorization
					cmsGroupId={0}
					funnelStagesVocabularyERC="L_CMP_FUNNEL_STAGE"
					hasUpdatePermission={true}
					objectEntryKeywords={[]}
					personasVocabularyERC="L_CMP_PERSONAS"
					selectedFunnelStageCategories={[]}
					selectedPersonaCategories={[]}
					vocabularies={mockVocabularies}
				/>
			);

			expect(getByText('personas')).toBeInTheDocument();
			expect(getByText('funnel-stages')).toBeInTheDocument();
			expect(getByText('Industry')).toBeInTheDocument();
		});

		it('renders one hidden input per category ID from every vocabulary', () => {
			const {container} = render(
				<Categorization
					cmsGroupId={0}
					funnelStagesVocabularyERC="L_CMP_FUNNEL_STAGE"
					hasUpdatePermission={true}
					objectEntryKeywords={[]}
					personasVocabularyERC="L_CMP_PERSONAS"
					selectedFunnelStageCategories={[]}
					selectedPersonaCategories={[]}
					vocabularies={mockVocabularies}
				/>
			);

			const hiddenInputs = container.querySelectorAll(
				'input[name="assetCategoryIds"]'
			);

			const values = Array.from(hiddenInputs).map(
				(input) => (input as HTMLInputElement).value
			);

			expect(values).toEqual(['1', '2', '3', '4', '5']);
		});

		it('renders the initial categories of every vocabulary as chips', () => {
			const {getByText} = render(
				<Categorization
					cmsGroupId={0}
					funnelStagesVocabularyERC="L_CMP_FUNNEL_STAGE"
					hasUpdatePermission={true}
					objectEntryKeywords={[]}
					personasVocabularyERC="L_CMP_PERSONAS"
					selectedFunnelStageCategories={[]}
					selectedPersonaCategories={[]}
					vocabularies={mockVocabularies}
				/>
			);

			expect(getByText('Decision Maker')).toBeInTheDocument();
			expect(getByText('Champion')).toBeInTheDocument();
			expect(getByText('Awareness')).toBeInTheDocument();
			expect(getByText('Consideration')).toBeInTheDocument();
			expect(getByText('Public Sector')).toBeInTheDocument();
		});

		it('renders the personas and funnel stages fields when the project vocabularies are not provided', () => {
			const {getByText} = render(
				<Categorization
					cmsGroupId={0}
					funnelStagesVocabularyERC="L_CMP_FUNNEL_STAGE"
					hasUpdatePermission={true}
					objectEntryKeywords={[]}
					personasVocabularyERC="L_CMP_PERSONAS"
					selectedFunnelStageCategories={mockFunnelStages}
					selectedPersonaCategories={mockPersonas}
				/>
			);

			expect(getByText('personas')).toBeInTheDocument();
			expect(getByText('funnel-stages')).toBeInTheDocument();
			expect(getByText('Decision Maker')).toBeInTheDocument();
			expect(getByText('Awareness')).toBeInTheDocument();
		});
	});
});
