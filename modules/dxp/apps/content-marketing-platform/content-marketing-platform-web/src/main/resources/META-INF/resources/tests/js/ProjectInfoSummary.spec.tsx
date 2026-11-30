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

const EMPTY_VOCABULARIES = [
	{categories: [], name: 'Personas'},
	{categories: [], name: 'Funnel Stage'},
	{categories: [], name: 'Industry'},
];

const FILLED_VOCABULARIES = [
	{categories: ['Decision Maker', 'Champion'], name: 'Personas'},
	{categories: ['Awareness', 'Consideration'], name: 'Funnel Stage'},
	{categories: ['Public Sector'], name: 'Industry'},
];

describe('ProjectInfoSummary', () => {
	it('renders with props', () => {
		const {getByText} = render(
			<ProjectInfoSummary
				cmpProjectObjectEntryId="123"
				dueDate="2023-12-31"
				hasUpdatePermission
				initialState="notStarted"
				manager={mockManager}
				sponsor={mockSponsor}
				states={mockStates}
				tags={['tag1', 'tag2']}
				vocabularies={EMPTY_VOCABULARIES}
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

	it('renders the categories of every vocabulary as chips', () => {
		const {getByText} = render(
			<ProjectInfoSummary
				cmpProjectObjectEntryId="123"
				dueDate="2023-12-31"
				hasUpdatePermission
				initialState="notStarted"
				manager={mockManager}
				sponsor={mockSponsor}
				states={mockStates}
				tags={[]}
				vocabularies={FILLED_VOCABULARIES}
			/>
		);

		expect(getByText('Decision Maker')).toBeInTheDocument();
		expect(getByText('Champion')).toBeInTheDocument();
		expect(getByText('Awareness')).toBeInTheDocument();
		expect(getByText('Consideration')).toBeInTheDocument();
		expect(getByText('Public Sector')).toBeInTheDocument();
	});

	it('renders a vocabulary without categories with its name and no chips', () => {
		const {getByText, queryByText} = render(
			<ProjectInfoSummary
				cmpProjectObjectEntryId="123"
				dueDate="2023-12-31"
				hasUpdatePermission
				initialState="notStarted"
				manager={mockManager}
				sponsor={mockSponsor}
				states={mockStates}
				tags={[]}
				vocabularies={EMPTY_VOCABULARIES}
			/>
		);

		expect(getByText('Industry')).toBeInTheDocument();
		expect(queryByText('Decision Maker')).not.toBeInTheDocument();
		expect(queryByText('Awareness')).not.toBeInTheDocument();
	});

	it('disables the state selector when the user lacks update permission', () => {
		render(
			<ProjectInfoSummary
				cmpProjectObjectEntryId="123"
				dueDate="2023-12-31"
				hasUpdatePermission={false}
				initialState="notStarted"
				manager={mockManager}
				sponsor={mockSponsor}
				states={mockStates}
				tags={[]}
				vocabularies={EMPTY_VOCABULARIES}
			/>
		);

		expect(screen.getByRole('combobox')).toHaveClass('disabled');
	});
});
