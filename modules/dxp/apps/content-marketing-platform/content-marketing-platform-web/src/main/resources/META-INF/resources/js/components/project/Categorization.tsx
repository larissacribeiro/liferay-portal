/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayPanel from '@clayui/panel';
import {sub} from 'frontend-js-web';
import React, {useEffect, useState} from 'react';

import VocabularyMultiSelect, {Category} from '../VocabularyMultiSelect';

import './Categorization.scss';

import {AssetTags, IAssetObjectEntry} from '@liferay/site-cms-site-initializer';

const SYSTEM_VOCABULARY_TEXTS: Record<
	string,
	{label: string; placeholder: string}
> = {
	L_CMP_FUNNEL_STAGE: {
		label: Liferay.Language.get('funnel-stages'),
		placeholder: Liferay.Language.get('add-stages'),
	},
	L_CMP_PERSONAS: {
		label: Liferay.Language.get('personas'),
		placeholder: Liferay.Language.get('add-personas'),
	},
};

export interface CategorizationVocabulary {
	externalReferenceCode: string;
	id: number;
	name: string;
	selectedCategories: Category[];
}

interface CategorizationProps {
	cmsGroupId: number;
	hasUpdatePermission: boolean;
	objectEntryKeywords: string[];
	projectGroupId?: number;
	vocabularies: CategorizationVocabulary[];
}

export default function Categorization({
	cmsGroupId,
	hasUpdatePermission,
	objectEntryKeywords,
	projectGroupId,
	vocabularies,
}: CategorizationProps) {
	const [categoriesByVocabularyId, setCategoriesByVocabularyId] = useState<
		Record<number, Category[]>
	>(() =>
		Object.fromEntries(
			vocabularies.map((vocabulary) => [
				vocabulary.id,
				vocabulary.selectedCategories,
			])
		)
	);
	const [formId, setFormId] = useState<string | undefined>();
	const [keywords, setKeywords] = useState<string[]>(objectEntryKeywords);

	const allIds = vocabularies.flatMap((vocabulary) =>
		(categoriesByVocabularyId[vocabulary.id] ?? []).map(
			(category) => category.id
		)
	);

	useEffect(() => {
		let form = document.querySelector('.lfr-main-form-container');

		if (!form) {
			form = document.querySelector('.lfr-layout-structure-item-form');
		}

		if (form) {
			setFormId(form.id);
		}
	}, []);

	return (
		<ClayPanel
			className="lfr-cmp__categorization"
			collapsable
			defaultExpanded
			displayTitle={Liferay.Language.get('categorization')}
			displayType="default"
			showCollapseIcon
		>
			<div className="lfr-cmp__categorization-grid">
				{vocabularies.map((vocabulary) => {
					const texts =
						SYSTEM_VOCABULARY_TEXTS[
							vocabulary.externalReferenceCode
						];

					return (
						<VocabularyMultiSelect
							disabled={!hasUpdatePermission}
							key={vocabulary.id}
							label={texts?.label ?? vocabulary.name}
							onChange={(categories) =>
								setCategoriesByVocabularyId(
									(currentCategoriesByVocabularyId) => ({
										...currentCategoriesByVocabularyId,
										[vocabulary.id]: categories,
									})
								)
							}
							placeholder={
								texts?.placeholder ??
								sub(
									Liferay.Language.get('add-x'),
									vocabulary.name
								)
							}
							value={
								categoriesByVocabularyId[vocabulary.id] ?? []
							}
							vocabularyId={vocabulary.id}
						/>
					);
				})}
			</div>

			{allIds.map((id) => (
				<input
					form={formId}
					key={id}
					name="assetCategoryIds"
					type="hidden"
					value={id}
				/>
			))}

			<div className="lfr-cmp__tags-container">
				<AssetTags
					cmsGroupId={cmsGroupId}
					collapsable={false}
					hasUpdatePermission={hasUpdatePermission}
					inputSize="regular"
					key={keywords.join(',') || 'tags'}
					objectEntry={
						{
							keywords,
						} as IAssetObjectEntry
					}
					projectGroupId={projectGroupId}
					updateObjectEntry={async ({
						keywords: updatedKeywords,
					}: Partial<IAssetObjectEntry>): Promise<void> => {
						setKeywords(
							updatedKeywords ? [...updatedKeywords] : []
						);
					}}
				/>

				<input
					form={formId}
					name="assetTagNames"
					type="hidden"
					value={keywords.join(',')}
				/>
			</div>
		</ClayPanel>
	);
}
