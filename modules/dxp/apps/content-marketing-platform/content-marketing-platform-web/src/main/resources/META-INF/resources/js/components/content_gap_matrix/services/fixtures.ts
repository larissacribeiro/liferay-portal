/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {
	FUNNEL_STAGE_VOCABULARY_ERC,
	MatrixData,
	MatrixVocabulary,
	PERSONAS_VOCABULARY_ERC,
	TaxonomyTerm,
	UNCATEGORIZED_ID,
} from '../types';

export const FUNNEL_STAGE_VOCABULARY: MatrixVocabulary = {
	externalReferenceCode: FUNNEL_STAGE_VOCABULARY_ERC,
	id: 30002,
	internal: true,
	name: 'Funnel Stage',
};

export const PERSONAS_VOCABULARY: MatrixVocabulary = {
	externalReferenceCode: PERSONAS_VOCABULARY_ERC,
	id: 30001,
	internal: true,
	name: 'Personas',
};

export const NO_FUNNEL_STAGE: TaxonomyTerm = {
	externalReferenceCode: null,
	id: UNCATEGORIZED_ID,
	name: 'No Funnel Stage',
	uncategorized: true,
};

export const NO_PERSONA: TaxonomyTerm = {
	externalReferenceCode: null,
	id: UNCATEGORIZED_ID,
	name: 'No Personas',
	uncategorized: true,
};

const FUNNEL_STAGES: TaxonomyTerm[] = [
	{
		description: 'Attract strangers and surface the problem (TOFU).',
		externalReferenceCode: 'STAGE_AWARENESS',
		id: '50001',
		name: 'Awareness',
	},
	{
		description: 'Educate evaluators comparing solutions (MOFU).',
		externalReferenceCode: 'STAGE_CONSIDERATION',
		id: '50002',
		name: 'Consideration',
	},
	{
		description: 'Convert qualified prospects ready to buy (BOFU).',
		externalReferenceCode: 'STAGE_DECISION',
		id: '50003',
		name: 'Decision',
	},
	{
		description:
			'Drive adoption, expansion, and reduce churn for existing customers.',
		externalReferenceCode: 'STAGE_RETENTION',
		id: '50004',
		name: 'Retention',
	},
	NO_FUNNEL_STAGE,
];

const PERSONAS: TaxonomyTerm[] = [
	{
		description:
			'Holds final purchase authority; weighs strategic fit, ROI, and business outcomes (typically C-level or VP).',
		externalReferenceCode: 'PERSONA_DECISION_MAKER',
		id: '40001',
		name: 'Decision Maker',
	},
	{
		description:
			'Internal advocate who drives the evaluation, rallies stakeholders, and pushes the deal forward.',
		externalReferenceCode: 'PERSONA_CHAMPION',
		id: '40002',
		name: 'Champion',
	},
	{
		description:
			'Assesses technical fit: architecture, integrations, security, and scalability.',
		externalReferenceCode: 'PERSONA_TECHNICAL_EVALUATOR',
		id: '40003',
		name: 'Technical Evaluator',
	},
	{
		description:
			'Day-to-day user of the product; cares about usability, productivity, and workflow fit.',
		externalReferenceCode: 'PERSONA_END_USER',
		id: '40004',
		name: 'End User',
	},
	NO_PERSONA,
];

/**
 * No assets at all.
 */
export const EMPTY_MATRIX: MatrixData = {
	cells: [],
	columns: FUNNEL_STAGES,
	rows: PERSONAS,
	totalAssetCount: 0,
};

/**
 * Full coverage. Every real combination has at least one asset.
 */
export const FULL_COVERAGE_MATRIX: MatrixData = {
	cells: [
		{columnId: '50001', rowId: '40001', totalCount: 7},
		{columnId: '50002', rowId: '40001', totalCount: 4},
		{columnId: '50003', rowId: '40001', totalCount: 9},
		{columnId: '50004', rowId: '40001', totalCount: 3},

		{columnId: '50001', rowId: '40002', totalCount: 5},
		{columnId: '50002', rowId: '40002', totalCount: 6},
		{columnId: '50003', rowId: '40002', totalCount: 2},
		{columnId: '50004', rowId: '40002', totalCount: 4},

		{columnId: '50001', rowId: '40003', totalCount: 8},
		{columnId: '50002', rowId: '40003', totalCount: 3},
		{columnId: '50003', rowId: '40003', totalCount: 5},
		{columnId: '50004', rowId: '40003', totalCount: 2},

		{columnId: '50001', rowId: '40004', totalCount: 6},
		{columnId: '50002', rowId: '40004', totalCount: 7},
		{columnId: '50003', rowId: '40004', totalCount: 4},
		{columnId: '50004', rowId: '40004', totalCount: 6},
	],
	columns: FUNNEL_STAGES,
	rows: PERSONAS,
	totalAssetCount: 55,
};

/**
 * Partial coverage with gaps
 */
export const PARTIAL_COVERAGE_MATRIX: MatrixData = {
	cells: [
		{columnId: '50001', rowId: '40001', totalCount: 8},
		{columnId: '50002', rowId: '40001', totalCount: 5},
		{columnId: '50003', rowId: '40001', totalCount: 6},
		{columnId: '50004', rowId: '40001', totalCount: 2},

		{columnId: '50001', rowId: '40002', totalCount: 4},
		{columnId: '50002', rowId: '40002', totalCount: 7},
		{columnId: '50003', rowId: '40002', totalCount: 3},
		{columnId: '50004', rowId: '40002', totalCount: 1},

		{columnId: '50001', rowId: '40003', totalCount: 6},
		{columnId: '50002', rowId: '40003', totalCount: 9},
		{columnId: '50003', rowId: '40003', totalCount: 4},
		{columnId: '50004', rowId: '40003', totalCount: 0},

		{columnId: '50001', rowId: '40004', totalCount: 10},
		{columnId: '50002', rowId: '40004', totalCount: 3},
		{columnId: '50003', rowId: '40004', totalCount: 0},
		{columnId: '50004', rowId: '40004', totalCount: 5},

		{
			columnId: '50001',
			rowId: NO_PERSONA.id,
			totalCount: 2,
		},
		{
			columnId: NO_FUNNEL_STAGE.id,
			rowId: NO_PERSONA.id,
			totalCount: 3,
		},
	],
	columns: FUNNEL_STAGES,
	rows: PERSONAS,
	totalAssetCount: 42,
};

/**
 * Assets exist but none are categorized.
 */
export const UNCATEGORIZED_MATRIX: MatrixData = {
	cells: [
		{
			columnId: NO_FUNNEL_STAGE.id,
			rowId: NO_PERSONA.id,
			totalCount: 18,
		},
	],
	columns: FUNNEL_STAGES,
	rows: PERSONAS,
	totalAssetCount: 18,
};
