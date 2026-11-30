/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayButton from '@clayui/button';
import ClayEmptyState from '@clayui/empty-state';
import ClayIcon from '@clayui/icon';
import ClayLoadingIndicator from '@clayui/loading-indicator';
import {FDS_EVENT} from '@liferay/frontend-data-set-web';
import {navigate, sub} from 'frontend-js-web';
import React, {useCallback, useEffect, useMemo, useState} from 'react';

import ContentGapMatrixAxisSelectors from './ContentGapMatrixAxisSelectors';
import ContentGapMatrixGrid from './ContentGapMatrixGrid';
import ContentGapMatrixHeader from './ContentGapMatrixHeader';
import ContentGapMatrixLegend from './ContentGapMatrixLegend';
import {ContentCoverageServiceImpl} from './services/ContentCoverageService';
import {
	FUNNEL_STAGE_VOCABULARY_ERC,
	MatrixData,
	MatrixVocabulary,
	PERSONAS_VOCABULARY_ERC,
} from './types';
import {useClearAssetFDSFilter} from './useAssetFDSFilter';
import {isSentinel} from './utils';

import './ContentGapMatrix.scss';

interface ContentGapMatrixCardProps {
	assetFDSId: string;
	cmpProjectObjectEntryDescription?: string;
	cmpProjectObjectEntryId: string;
	cmpProjectObjectEntryTitle: string;
	cmpProjectScopeKey?: string;
	editProjectURL?: string;
	vocabularies: MatrixVocabulary[];
}

interface Axes {
	columnVocabularyId?: number;
	rowVocabularyId?: number;
}

const contentCoverageService = ContentCoverageServiceImpl;

function getVocabulary(
	vocabularies: MatrixVocabulary[],
	vocabularyId: number | undefined,
	defaultExternalReferenceCode: string
): MatrixVocabulary | undefined {
	return (
		vocabularies.find((vocabulary) => vocabulary.id === vocabularyId) ??
		vocabularies.find(
			(vocabulary) =>
				vocabulary.externalReferenceCode ===
				defaultExternalReferenceCode
		) ??
		vocabularies[0]
	);
}

export default function ContentGapMatrixCard({
	assetFDSId,
	cmpProjectObjectEntryDescription,
	cmpProjectObjectEntryId,
	cmpProjectObjectEntryTitle,
	cmpProjectScopeKey,
	editProjectURL,
	vocabularies,
}: ContentGapMatrixCardProps) {
	const [axes, setAxes] = useState<Axes>({});
	const [data, setData] = useState<MatrixData | null>(null);
	const [error, setError] = useState(false);
	const [loading, setLoading] = useState(true);

	const clearAssetFDSFilter = useClearAssetFDSFilter(assetFDSId);

	const columnVocabulary = useMemo(
		() =>
			getVocabulary(
				vocabularies,
				axes.columnVocabularyId,
				FUNNEL_STAGE_VOCABULARY_ERC
			),
		[axes.columnVocabularyId, vocabularies]
	);
	const rowVocabulary = useMemo(
		() =>
			getVocabulary(
				vocabularies,
				axes.rowVocabularyId,
				PERSONAS_VOCABULARY_ERC
			),
		[axes.rowVocabularyId, vocabularies]
	);

	const fetchMatrix = useCallback(async () => {
		if (!columnVocabulary || !rowVocabulary) {
			return;
		}

		setError(false);
		setLoading(true);

		try {
			setData(
				await contentCoverageService.getMatrix(
					cmpProjectObjectEntryId,
					{columnVocabulary, rowVocabulary}
				)
			);
		}
		catch {
			setError(true);
		}
		finally {
			setLoading(false);
		}
	}, [cmpProjectObjectEntryId, columnVocabulary, rowVocabulary]);

	useEffect(() => {
		fetchMatrix();
	}, [fetchMatrix]);

	useEffect(() => {
		Liferay.on(FDS_EVENT.DISPLAY_UPDATED, fetchMatrix);

		return () => {
			Liferay.detach(FDS_EVENT.DISPLAY_UPDATED, fetchMatrix);
		};
	}, [fetchMatrix]);

	const header = (
		<ContentGapMatrixHeader
			cmpProjectObjectEntryDescription={cmpProjectObjectEntryDescription}
			cmpProjectObjectEntryId={cmpProjectObjectEntryId}
			cmpProjectObjectEntryTitle={cmpProjectObjectEntryTitle}
			cmpProjectScopeKey={cmpProjectScopeKey}
			data={!loading && !error && data ? data : undefined}
		/>
	);

	if (!columnVocabulary || !rowVocabulary) {
		return (
			<div className="lfr-cmp__content-gap-matrix-card">
				{header}

				<div className="lfr-cmp__content-gap-matrix-container">
					<div className="empty-state">
						<ClayEmptyState
							small
							title={Liferay.Language.get('an-error-occurred')}
						/>
					</div>
				</div>
			</div>
		);
	}

	const defaultAxes =
		columnVocabulary.externalReferenceCode ===
			FUNNEL_STAGE_VOCABULARY_ERC &&
		rowVocabulary.externalReferenceCode === PERSONAS_VOCABULARY_ERC;

	const unconfigured =
		defaultAxes &&
		!!data &&
		data.columns.every(isSentinel) &&
		data.rows.every(isSentinel);

	return (
		<div className="lfr-cmp__content-gap-matrix-card">
			{header}

			<div className="lfr-cmp__content-gap-matrix-container">
				<div className="lfr-cmp__content-gap-matrix-intro">
					<h5 className="lfr-cmp__content-gap-matrix-title">
						{Liferay.FeatureFlags['LPD-101486']
							? Liferay.Language.get('asset-inventory')
							: sub(
									Liferay.Language.get(
										'amount-of-assets-per-x'
									),
									[
										`${Liferay.Language.get(
											'persona'
										)} × ${Liferay.Language.get('funnel-stage')}`,
									]
								)}
					</h5>

					<p className="lfr-cmp__content-gap-matrix-description">
						{Liferay.FeatureFlags['LPD-101486']
							? Liferay.Language.get(
									'this-report-provides-a-breakdown-of-all-assets-by-categorization'
								)
							: Liferay.Language.get(
									'this-report-provides-a-breakdown-of-all-project-assets-by-persona-and-funnel-stage'
								)}
					</p>
				</div>

				{Liferay.FeatureFlags['LPD-101486'] && (
					<ContentGapMatrixAxisSelectors
						columnVocabulary={columnVocabulary}
						onChange={(newAxes) => {
							clearAssetFDSFilter();

							setAxes({
								columnVocabularyId: newAxes.columnVocabulary.id,
								rowVocabularyId: newAxes.rowVocabulary.id,
							});
						}}
						rowVocabulary={rowVocabulary}
						vocabularies={vocabularies}
					/>
				)}

				{loading ? (
					<ClayLoadingIndicator />
				) : error || !data ? (
					<div className="empty-state">
						<ClayEmptyState
							small
							title={Liferay.Language.get('an-error-occurred')}
						/>
					</div>
				) : unconfigured ? (
					<div className="empty-state">
						<ClayEmptyState
							description={Liferay.Language.get(
								'define-personas-and-funnel-stages-to-unlock-content-coverage-insights-and-align-your-content-strategy'
							)}
							imgSrc={`${Liferay.ThemeDisplay.getPathThemeImages()}/states/cmp_empty_state_personas.svg`}
							small
							title={Liferay.Language.get(
								'no-personas-or-funnel-stages-configured'
							)}
						>
							{editProjectURL && (
								<ClayButton
									displayType="secondary"
									onClick={() => {
										navigate(editProjectURL);
									}}
								>
									{Liferay.Language.get('edit-project')}

									<ClayIcon
										className="c-ml-2"
										symbol="shortcut"
									/>
								</ClayButton>
							)}
						</ClayEmptyState>
					</div>
				) : (
					<>
						<ContentGapMatrixGrid
							assetFDSId={assetFDSId}
							cmpProjectObjectEntryId={cmpProjectObjectEntryId}
							cmpProjectScopeKey={cmpProjectScopeKey}
							columnVocabulary={columnVocabulary}
							data={data}
							rowVocabulary={rowVocabulary}
						/>

						{Liferay.FeatureFlags['LPD-101486'] && (
							<ContentGapMatrixLegend />
						)}
					</>
				)}
			</div>
		</div>
	);
}
