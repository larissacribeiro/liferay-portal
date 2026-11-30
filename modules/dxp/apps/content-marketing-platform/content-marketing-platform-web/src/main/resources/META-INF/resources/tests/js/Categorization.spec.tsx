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

function getVocabularies({
	funnelStages = [],
	industries = [],
	personas = [],
}: {
	funnelStages?: typeof mockFunnelStages;
	industries?: typeof mockIndustries;
	personas?: typeof mockPersonas;
} = {}) {
	return [
		{
			externalReferenceCode: 'L_CMP_PERSONAS',
			id: 101,
			name: 'Personas',
			selectedCategories: personas,
		},
		{
			externalReferenceCode: 'L_CMP_FUNNEL_STAGE',
			id: 102,
			name: 'Funnel Stage',
			selectedCategories: funnelStages,
		},
		{
			externalReferenceCode: 'INDUSTRY',
			id: 103,
			name: 'Industry',
			selectedCategories: industries,
		},
	];
}

describe('Categorization', () => {
	it('renders the categorization header', () => {
		const {getByText} = render(
			<Categorization
				cmsGroupId={0}
				hasUpdatePermission={true}
				objectEntryKeywords={[]}
				vocabularies={getVocabularies()}
			/>
		);

		expect(getByText('categorization')).toBeInTheDocument();
	});

	it('renders one field per vocabulary available to the project', () => {
		const {getByText} = render(
			<Categorization
				cmsGroupId={0}
				hasUpdatePermission={true}
				objectEntryKeywords={[]}
				vocabularies={getVocabularies()}
			/>
		);

		expect(getByText('personas')).toBeInTheDocument();
		expect(getByText('funnel-stages')).toBeInTheDocument();
		expect(getByText('Industry')).toBeInTheDocument();
	});

	it('renders the initial categories of every vocabulary as chips', () => {
		const {getByText} = render(
			<Categorization
				cmsGroupId={0}
				hasUpdatePermission={true}
				objectEntryKeywords={[]}
				vocabularies={getVocabularies({
					funnelStages: mockFunnelStages,
					industries: mockIndustries,
					personas: mockPersonas,
				})}
			/>
		);

		expect(getByText('Decision Maker')).toBeInTheDocument();
		expect(getByText('Champion')).toBeInTheDocument();
		expect(getByText('Awareness')).toBeInTheDocument();
		expect(getByText('Consideration')).toBeInTheDocument();
		expect(getByText('Public Sector')).toBeInTheDocument();
	});

	it('renders one hidden input per category ID from every vocabulary', () => {
		const {container} = render(
			<Categorization
				cmsGroupId={0}
				hasUpdatePermission={true}
				objectEntryKeywords={[]}
				vocabularies={getVocabularies({
					funnelStages: mockFunnelStages,
					industries: mockIndustries,
					personas: mockPersonas,
				})}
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

	it('renders no hidden inputs when no categories are selected', () => {
		const {container} = render(
			<Categorization
				cmsGroupId={0}
				hasUpdatePermission={true}
				objectEntryKeywords={[]}
				vocabularies={getVocabularies()}
			/>
		);

		const hiddenInputs = container.querySelectorAll(
			'input[name="assetCategoryIds"]'
		);

		expect(hiddenInputs).toHaveLength(0);
	});
});
