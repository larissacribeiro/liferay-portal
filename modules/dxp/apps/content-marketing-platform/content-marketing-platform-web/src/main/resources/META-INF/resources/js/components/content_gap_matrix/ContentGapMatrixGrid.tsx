/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {ClayTooltipProvider} from '@clayui/tooltip';
import {CONTENT_CHANGED_EVENT} from '@liferay/ai-hub-cell-js-components-web';
import {FDS_EVENT} from '@liferay/frontend-data-set-web';
import {sub} from 'frontend-js-web';
import React, {useEffect} from 'react';

import ContentGapCell from './ContentGapCell';
import {
	FUNNEL_STAGE_VOCABULARY_ERC,
	MatrixData,
	MatrixVocabulary,
	PERSONAS_VOCABULARY_ERC,
	TaxonomyTerm,
} from './types';
import {useAIInsightsChatContext} from './useAIInsightsChatContext';
import {useAssetFDSFilter} from './useAssetFDSFilter';
import {buildCountsByCellKey, getCellKey, getMaxRealCount} from './utils';

export default function ContentGapMatrixGrid({
	assetFDSId,
	cmpProjectObjectEntryId,
	cmpProjectScopeKey,
	columnVocabulary,
	data,
	rowVocabulary,
}: {
	assetFDSId: string;
	cmpProjectObjectEntryId?: string;
	cmpProjectScopeKey?: string;
	columnVocabulary: MatrixVocabulary;
	data: MatrixData;
	rowVocabulary: MatrixVocabulary;
}) {
	const {columns, rows} = data;

	const countsByCellKey = buildCountsByCellKey(data.cells);
	const maxRealCount = getMaxRealCount(data);

	const {applyFilter, filteredColumnId, filteredRowId} = useAssetFDSFilter(
		assetFDSId,
		data,
		{columnVocabulary, rowVocabulary}
	);

	useEffect(() => {
		const handleContentChanged = () => {
			Liferay.fire(FDS_EVENT.UPDATE_DISPLAY, {id: assetFDSId});
		};

		Liferay.on(CONTENT_CHANGED_EVENT, handleContentChanged);

		return () => {
			Liferay.detach(CONTENT_CHANGED_EVENT, handleContentChanged);
		};
	}, [assetFDSId]);

	const getCount = (rowId: string, columnId: string) =>
		countsByCellKey.get(getCellKey(rowId, columnId)) ?? 0;

	const getAIInsightsChatContext = useAIInsightsChatContext({
		cmpProjectObjectEntryId,
		cmpProjectScopeKey,
	});

	const personasInRows =
		rowVocabulary.externalReferenceCode === PERSONAS_VOCABULARY_ERC &&
		columnVocabulary.externalReferenceCode === FUNNEL_STAGE_VOCABULARY_ERC;

	const personasInColumns =
		rowVocabulary.externalReferenceCode === FUNNEL_STAGE_VOCABULARY_ERC &&
		columnVocabulary.externalReferenceCode === PERSONAS_VOCABULARY_ERC;

	const handleGenerate = (row: TaxonomyTerm, column: TaxonomyTerm) => {
		const funnelStage = personasInRows ? column : row;
		const persona = personasInRows ? row : column;

		Liferay.fire('openAIAssistantChat', {
			context: {
				...getAIInsightsChatContext(),
				gaps: [
					{
						funnelStage: funnelStage.name,
						funnelStageId: funnelStage.id,
						persona: persona.name,
						personaId: persona.id,
					},
				],
			},
			message: sub(
				Liferay.Language.get(
					'generate-content-for-the-x-persona-and-the-x-funnel-stage'
				),
				persona.name,
				funnelStage.name
			),
		});
	};

	return (
		<ClayTooltipProvider>
			<div className="lfr-cmp__content-gap-matrix-grid-container">
				<div
					aria-colcount={columns.length + 1}
					aria-rowcount={rows.length + 1}
					className="lfr-cmp__content-gap-matrix-grid"
					role="grid"
					style={{
						gridTemplateColumns: `minmax(8rem, auto) repeat(${columns.length}, minmax(6rem, 1fr))`,
					}}
				>
					<div className="lfr-cmp__content-gap-matrix-row" role="row">
						<div
							className="lfr-cmp__content-gap-matrix-corner"
							role="columnheader"
						/>

						{columns.map((column) => (
							<div
								className="lfr-cmp__content-gap-matrix-column-header"
								key={column.id}
								role="columnheader"
								title={column.description}
							>
								{column.name}
							</div>
						))}
					</div>

					{rows.map((row) => (
						<div
							className="lfr-cmp__content-gap-matrix-row"
							key={row.id}
							role="row"
						>
							<div
								className="lfr-cmp__content-gap-matrix-row-header"
								role="rowheader"
								title={row.description}
							>
								{row.name}
							</div>

							{columns.map((column) => (
								<ContentGapCell
									column={column}
									key={column.id}
									maxRealCount={maxRealCount}
									onFilter={applyFilter}
									onGenerate={
										personasInRows || personasInColumns
											? handleGenerate
											: undefined
									}
									row={row}
									selected={
										filteredRowId === row.id &&
										filteredColumnId === column.id
									}
									totalCount={getCount(row.id, column.id)}
								/>
							))}
						</div>
					))}
				</div>
			</div>
		</ClayTooltipProvider>
	);
}
