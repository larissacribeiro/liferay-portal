/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayPanel from '@clayui/panel';
import {sub} from 'frontend-js-web';
import React, {useEffect, useState} from 'react';

import VocabularyMultiSelect, {Category} from '../VocabularyMultiSelect';
import {SYSTEM_VOCABULARY_TEXTS} from './systemVocabularyTexts';

import './Categorization.scss';

import {AssetTags, IAssetObjectEntry} from '@liferay/site-cms-site-initializer';

export interface CategorizationVocabulary {
	externalReferenceCode: string;
	id?: number;
	name: string;
	selectedCategories: Category[];
}

interface CategorizationProps {
	cmsGroupId: number;
	funnelStagesVocabularyERC: string;
	hasUpdatePermission: boolean;
	objectEntryKeywords: string[];
	personasVocabularyERC: string;
	projectGroupId?: number;
	selectedFunnelStageCategories: Category[];
	selectedPersonaCategories: Category[];
	vocabularies?: CategorizationVocabulary[];
}

export default function Categorization({
	cmsGroupId,
	funnelStagesVocabularyERC,
	hasUpdatePermission,
	objectEntryKeywords,
	personasVocabularyERC,
	projectGroupId,
	selectedFunnelStageCategories,
	selectedPersonaCategories,
	vocabularies: projectVocabularies,
}: CategorizationProps) {
	const vocabularies: CategorizationVocabulary[] =
		Liferay.FeatureFlags['LPD-101486'] && projectVocabularies
			? projectVocabularies
			: [
					{
						externalReferenceCode: personasVocabularyERC,
						name: Liferay.Language.get('personas'),
						selectedCategories: selectedPersonaCategories,
					},
					{
						externalReferenceCode: funnelStagesVocabularyERC,
						name: Liferay.Language.get('funnel-stages'),
						selectedCategories: selectedFunnelStageCategories,
					},
				];

	const [categoriesByVocabularyERC, setCategoriesByVocabularyERC] = useState<
		Record<string, Category[]>
	>(() =>
		Object.fromEntries(
			vocabularies.map((vocabulary) => [
				vocabulary.externalReferenceCode,
				vocabulary.selectedCategories,
			])
		)
	);
	const [formId, setFormId] = useState<string | undefined>();
	const [keywords, setKeywords] = useState<string[]>(objectEntryKeywords);

	const allIds = vocabularies.flatMap((vocabulary) =>
		(categoriesByVocabularyERC[vocabulary.externalReferenceCode] ?? []).map(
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
							key={vocabulary.externalReferenceCode}
							label={texts?.label ?? vocabulary.name}
							onChange={(categories) =>
								setCategoriesByVocabularyERC(
									(currentCategoriesByVocabularyERC) => ({
										...currentCategoriesByVocabularyERC,
										[vocabulary.externalReferenceCode]:
											categories,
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
								categoriesByVocabularyERC[
									vocabulary.externalReferenceCode
								] ?? []
							}
							vocabularyERC={vocabulary.externalReferenceCode}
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
