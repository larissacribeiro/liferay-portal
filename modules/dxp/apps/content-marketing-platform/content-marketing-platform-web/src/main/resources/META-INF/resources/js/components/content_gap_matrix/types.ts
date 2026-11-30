/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {sub} from 'frontend-js-web';

export interface MatrixVocabulary {
	externalReferenceCode: string;
	id: number;

	/**
	 * Whether the vocabulary is only visible internally. The search index keeps
	 * the categories of internal and public vocabularies in separate fields.
	 */
	internal: boolean;

	name: string;
}

export interface TaxonomyTerm {
	description?: string;
	externalReferenceCode: string | null;
	id: string;
	name: string;
	uncategorized?: boolean;
}

export interface SpaceOption {
	externalReferenceCode: string;
	id: string;
	label: string;
}

export interface MatrixCell {
	columnId: string;
	rowId: string;
	totalCount: number;
}

export interface MatrixData {
	cells: MatrixCell[];
	columns: TaxonomyTerm[];
	rows: TaxonomyTerm[];
	totalAssetCount: number;
}

export const FUNNEL_STAGE_VOCABULARY_ERC = 'L_CMP_FUNNEL_STAGE';

export const PERSONAS_VOCABULARY_ERC = 'L_CMP_PERSONAS';

/**
 * Id the content-coverage endpoint uses for the filters aggregation's "other"
 * bucket — the assets with no category of an axis' vocabulary. The sentinel
 * terms reuse it so those cells land in the "No <vocabulary>" row / column.
 */
export const UNCATEGORIZED_ID = '-1';

export function getAxisLabel(vocabulary: MatrixVocabulary): string {
	if (
		!Liferay.FeatureFlags['LPD-101486'] &&
		vocabulary.externalReferenceCode === PERSONAS_VOCABULARY_ERC
	) {
		return Liferay.Language.get('persona');
	}

	return vocabulary.name;
}

export function getUncategorizedTerm(
	vocabulary: MatrixVocabulary
): TaxonomyTerm {
	let name = sub(Liferay.Language.get('no-x'), vocabulary.name);

	if (!Liferay.FeatureFlags['LPD-101486']) {
		if (vocabulary.externalReferenceCode === FUNNEL_STAGE_VOCABULARY_ERC) {
			name = Liferay.Language.get('no-funnel');
		}
		else if (
			vocabulary.externalReferenceCode === PERSONAS_VOCABULARY_ERC
		) {
			name = Liferay.Language.get('no-persona');
		}
	}

	return {
		externalReferenceCode: null,
		id: UNCATEGORIZED_ID,
		name,
		uncategorized: true,
	};
}
