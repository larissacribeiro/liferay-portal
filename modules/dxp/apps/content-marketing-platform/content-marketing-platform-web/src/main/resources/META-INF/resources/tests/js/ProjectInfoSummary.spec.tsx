/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import '@testing-library/jest-dom';
import {render, screen} from '@testing-library/react';
import React from 'react';

import ProjectInfoSummary from '../../js/components/project/ProjectInfoSummary';

const mockStates = [
	{key: 'notStarted', name: 'Not Started', nextStates: ['inProgress']},
	{key: 'inProgress', name: 'In Progress', nextStates: ['notStarted']},
];

const mockManager = {image: '', name: 'Manager Name'};
const mockSponsor = {image: '', name: 'Sponsor Name'};

const mockVocabularies = [
	{categories: ['Decision Maker'], name: 'Personas'},
	{categories: ['Awareness'], name: 'Funnel Stage'},
	{categories: ['Public Sector'], name: 'Industry'},
	{categories: [], name: 'Region'},
];

describe('ProjectInfoSummary', () => {
	it('renders with props', () => {
		const {getByText} = render(
			<ProjectInfoSummary
				cmpProjectObjectEntryId="123"
				dueDate="2023-12-31"
				funnelStages={[]}
				hasUpdatePermission
				initialState="notStarted"
				manager={mockManager}
				personas={[]}
				sponsor={mockSponsor}
				states={mockStates}
				tags={['tag1', 'tag2']}
			/>
		);

		expect(getByText('Dec 31, 2023')).toBeInTheDocument();
		expect(getByText('Manager Name')).toBeInTheDocument();
		expect(getByText('Sponsor Name')).toBeInTheDocument();
		expect(getByText('not-started')).toBeInTheDocument();
		expect(getByText('tag1')).toBeInTheDocument();
		expect(getByText('tag2')).toBeInTheDocument();
		expect(screen.getByRole('combobox')).not.toHaveClass('disabled');
	});

	it('renders personas and funnel stages as chips', () => {
		const {getByText} = render(
			<ProjectInfoSummary
				cmpProjectObjectEntryId="123"
				dueDate="2023-12-31"
				funnelStages={['Awareness', 'Consideration']}
				hasUpdatePermission
				initialState="notStarted"
				manager={mockManager}
				personas={['Decision Maker', 'Champion']}
				sponsor={mockSponsor}
				states={mockStates}
				tags={[]}
			/>
		);

		expect(getByText('Decision Maker')).toBeInTheDocument();
		expect(getByText('Champion')).toBeInTheDocument();
		expect(getByText('Awareness')).toBeInTheDocument();
		expect(getByText('Consideration')).toBeInTheDocument();
	});

	it('renders empty personas and funnel stages without chips', () => {
		const {queryByText} = render(
			<ProjectInfoSummary
				cmpProjectObjectEntryId="123"
				dueDate="2023-12-31"
				funnelStages={[]}
				hasUpdatePermission
				initialState="notStarted"
				manager={mockManager}
				personas={[]}
				sponsor={mockSponsor}
				states={mockStates}
				tags={[]}
			/>
		);

		expect(queryByText('Decision Maker')).not.toBeInTheDocument();
		expect(queryByText('Awareness')).not.toBeInTheDocument();
	});

	it('disables the state selector when the user lacks update permission', () => {
		render(
			<ProjectInfoSummary
				cmpProjectObjectEntryId="123"
				dueDate="2023-12-31"
				funnelStages={[]}
				hasUpdatePermission={false}
				initialState="notStarted"
				manager={mockManager}
				personas={[]}
				sponsor={mockSponsor}
				states={mockStates}
				tags={[]}
			/>
		);

		expect(screen.getByRole('combobox')).toHaveClass('disabled');
	});

	it('ignores the project vocabularies when LPD-101486 is disabled', () => {
		const {getByText, queryByText} = render(
			<ProjectInfoSummary
				cmpProjectObjectEntryId="123"
				dueDate="2023-12-31"
				funnelStages={['Consideration']}
				hasUpdatePermission
				initialState="notStarted"
				manager={mockManager}
				personas={['Champion']}
				sponsor={mockSponsor}
				states={mockStates}
				tags={[]}
				vocabularies={mockVocabularies}
			/>
		);

		expect(getByText('personas')).toBeInTheDocument();
		expect(getByText('funnel-stages')).toBeInTheDocument();
		expect(getByText('Champion')).toBeInTheDocument();
		expect(getByText('Consideration')).toBeInTheDocument();
		expect(queryByText('Industry')).not.toBeInTheDocument();
		expect(queryByText('Public Sector')).not.toBeInTheDocument();
		expect(queryByText('categorization')).not.toBeInTheDocument();
	});

	describe('when LPD-101486 is enabled', () => {
		beforeEach(() => {
			Liferay.FeatureFlags['LPD-101486'] = true;
		});

		afterEach(() => {
			Liferay.FeatureFlags['LPD-101486'] = false;
		});

		it('groups the vocabularies and the tags in a separate categorization card', () => {
			const {container, getByText} = render(
				<ProjectInfoSummary
					cmpProjectObjectEntryId="123"
					dueDate="2023-12-31"
					funnelStages={['Consideration']}
					hasUpdatePermission
					initialState="notStarted"
					manager={mockManager}
					personas={['Champion']}
					sponsor={mockSponsor}
					states={mockStates}
					tags={['tag1']}
					vocabularies={mockVocabularies}
				/>
			);

			const cards = container.querySelectorAll('.lfr-cmp__info-summary');

			expect(cards).toHaveLength(2);

			expect(cards[0]).toContainElement(getByText('info'));
			expect(cards[0]).toContainElement(getByText('Dec 31, 2023'));
			expect(cards[0]).not.toContainElement(getByText('Industry'));

			expect(cards[1]).toContainElement(getByText('categorization'));
			expect(cards[1]).toContainElement(getByText('Industry'));
			expect(cards[1]).toContainElement(getByText('tag1'));
		});

		it('keeps the current labels of the system vocabularies identified by external reference code', () => {
			const {getByText, queryByText} = render(
				<ProjectInfoSummary
					cmpProjectObjectEntryId="123"
					dueDate="2023-12-31"
					funnelStages={[]}
					hasUpdatePermission
					initialState="notStarted"
					manager={mockManager}
					personas={[]}
					sponsor={mockSponsor}
					states={mockStates}
					tags={[]}
					vocabularies={[
						{
							categories: ['Decision Maker'],
							externalReferenceCode: 'L_CMP_PERSONAS',
							name: 'Personas',
						},
						{
							categories: ['Awareness'],
							externalReferenceCode: 'L_CMP_FUNNEL_STAGE',
							name: 'Funnel Stage',
						},
						{
							categories: ['Public Sector'],
							externalReferenceCode: 'INDUSTRY',
							name: 'Industry',
						},
					]}
				/>
			);

			expect(getByText('personas')).toBeInTheDocument();
			expect(getByText('funnel-stages')).toBeInTheDocument();
			expect(queryByText('Funnel Stage')).not.toBeInTheDocument();
			expect(getByText('Industry')).toBeInTheDocument();
		});

		it('renders one row per vocabulary available to the project with its categories as chips', () => {
			const {getByText} = render(
				<ProjectInfoSummary
					cmpProjectObjectEntryId="123"
					dueDate="2023-12-31"
					funnelStages={['Consideration']}
					hasUpdatePermission
					initialState="notStarted"
					manager={mockManager}
					personas={['Champion']}
					sponsor={mockSponsor}
					states={mockStates}
					tags={[]}
					vocabularies={mockVocabularies}
				/>
			);

			expect(getByText('Personas')).toBeInTheDocument();
			expect(getByText('Decision Maker')).toBeInTheDocument();
			expect(getByText('Funnel Stage')).toBeInTheDocument();
			expect(getByText('Awareness')).toBeInTheDocument();
			expect(getByText('Industry')).toBeInTheDocument();
			expect(getByText('Public Sector')).toBeInTheDocument();
		});

		it('renders the personas and funnel stages rows in the categorization card when the project vocabularies are not provided', () => {
			const {container, getByText} = render(
				<ProjectInfoSummary
					cmpProjectObjectEntryId="123"
					dueDate="2023-12-31"
					funnelStages={['Consideration']}
					hasUpdatePermission
					initialState="notStarted"
					manager={mockManager}
					personas={['Champion']}
					sponsor={mockSponsor}
					states={mockStates}
					tags={[]}
				/>
			);

			const cards = container.querySelectorAll('.lfr-cmp__info-summary');

			expect(cards).toHaveLength(2);

			expect(cards[1]).toContainElement(getByText('categorization'));
			expect(cards[1]).toContainElement(getByText('personas'));
			expect(cards[1]).toContainElement(getByText('funnel-stages'));
			expect(cards[1]).toContainElement(getByText('Champion'));
			expect(cards[1]).toContainElement(getByText('Consideration'));
		});

		it('renders the row of a vocabulary with no categories selected', () => {
			const {getByText} = render(
				<ProjectInfoSummary
					cmpProjectObjectEntryId="123"
					dueDate="2023-12-31"
					funnelStages={['Consideration']}
					hasUpdatePermission
					initialState="notStarted"
					manager={mockManager}
					personas={['Champion']}
					sponsor={mockSponsor}
					states={mockStates}
					tags={[]}
					vocabularies={mockVocabularies}
				/>
			);

			expect(getByText('Region')).toBeInTheDocument();
		});
	});
});
