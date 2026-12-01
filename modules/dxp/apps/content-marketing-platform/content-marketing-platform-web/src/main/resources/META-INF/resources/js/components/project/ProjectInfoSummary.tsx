/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import Label from '@clayui/label';
import {DateRenderer} from '@liferay/frontend-data-set-web';
import {displayErrorToast} from '@liferay/site-cms-site-initializer';
import React, {useState} from 'react';

import {patchProjectById} from '../../utils/api';
import {displayStateSuccessToast} from '../../utils/toastUtil';
import {UPDATE_HISTORY} from '../History';
import InfoSummary from '../InfoSummary';
import StateSelector, {State} from '../StateSelector';
import User, {UserProps} from './User';
import {SYSTEM_VOCABULARY_TEXTS} from './systemVocabularyTexts';

interface ProjectInfoSummaryProps {
	cmpProjectObjectEntryId: string;
	dueDate: string;
	funnelStages: string[];
	hasUpdatePermission: boolean;
	initialState: string;
	manager: UserProps;
	personas: string[];
	sponsor: UserProps;
	states: State[];
	tags: string[];
	vocabularies?: Array<{
		categories: string[];
		externalReferenceCode?: string;
		name: string;
	}>;
}

export default function ProjectInfoSummary({
	cmpProjectObjectEntryId,
	dueDate,
	funnelStages,
	hasUpdatePermission,
	initialState,
	manager,
	personas,
	sponsor,
	states,
	tags,
	vocabularies: projectVocabularies,
}: ProjectInfoSummaryProps) {
	const [selectedStateKey, setSelectedStateKey] = useState(initialState);
	const [stateSelectorDisabled, setStateSelectorDisabled] = useState(false);

	const categorizationEnabled =
		Liferay.FeatureFlags['LPD-101486'] && !!projectVocabularies;

	const vocabularies =
		categorizationEnabled && projectVocabularies
			? projectVocabularies
			: [
					{
						categories: personas,
						name: Liferay.Language.get('personas'),
					},
					{
						categories: funnelStages,
						name: Liferay.Language.get('funnel-stages'),
					},
				];

	const infoItems = [
		{
			label: Liferay.Language.get('state'),
			value: (
				<StateSelector
					disabled={!hasUpdatePermission || stateSelectorDisabled}
					onChange={async (key: string) => {
						setStateSelectorDisabled(true);

						const {error} = await patchProjectById({
							body: {state: key},
							projectId: cmpProjectObjectEntryId,
						});

						if (!error) {
							setSelectedStateKey(key);

							displayStateSuccessToast();

							Liferay.fire(UPDATE_HISTORY);
						}
						else {
							displayErrorToast(error);
						}

						setStateSelectorDisabled(false);
					}}
					selectedKey={selectedStateKey}
					small
					states={states}
				/>
			),
		},
		{
			label: Liferay.Language.get('manager'),
			value: <User {...manager} />,
		},
		{
			label: Liferay.Language.get('sponsor'),
			value: <User {...sponsor} />,
		},
		{
			label: Liferay.Language.get('due-date'),
			value: DateRenderer({value: dueDate}) ?? '',
		},
	];

	const categorizationItems = [
		...vocabularies.map((vocabulary) => ({
			label:
				SYSTEM_VOCABULARY_TEXTS[vocabulary.externalReferenceCode ?? '']
					?.label ?? vocabulary.name,
			value: (
				<div className="lfr-cmp__info-categories">
					{vocabulary.categories.map((category) => (
						<Label displayType="secondary" inverse key={category}>
							{category}
						</Label>
					))}
				</div>
			),
		})),
		{
			label: Liferay.Language.get('tags'),
			value: (
				<div className="lfr-cmp__info-categories">
					{tags.map((tag) => (
						<Label displayType="secondary" inverse key={tag}>
							{tag}
						</Label>
					))}
				</div>
			),
		},
	];

	if (!categorizationEnabled) {
		return (
			<InfoSummary
				defaultOpen={true}
				items={[...infoItems, ...categorizationItems]}
			/>
		);
	}

	return (
		<>
			<InfoSummary defaultOpen={true} items={infoItems} />

			<InfoSummary
				defaultOpen={true}
				items={categorizationItems}
				title={Liferay.Language.get('categorization')}
			/>
		</>
	);
}
