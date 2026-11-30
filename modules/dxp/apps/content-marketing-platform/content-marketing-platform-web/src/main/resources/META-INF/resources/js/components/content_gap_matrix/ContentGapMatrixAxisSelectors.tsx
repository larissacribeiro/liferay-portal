/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayButton, {ClayButtonWithIcon} from '@clayui/button';
import ClayDropDown from '@clayui/drop-down';
import ClayIcon from '@clayui/icon';
import {ClayTooltipProvider} from '@clayui/tooltip';
import React, {useState} from 'react';

import {MatrixVocabulary} from './types';

function AxisSelector({
	label,
	onChange,
	selectedVocabulary,
	vocabularies,
}: {
	label: string;
	onChange: (vocabulary: MatrixVocabulary) => void;
	selectedVocabulary: MatrixVocabulary;
	vocabularies: MatrixVocabulary[];
}) {
	const [active, setActive] = useState(false);
	const [query, setQuery] = useState('');

	const normalizedQuery = query.trim().toLowerCase();

	const filteredVocabularies = vocabularies.filter((vocabulary) =>
		vocabulary.name.toLowerCase().includes(normalizedQuery)
	);

	return (
		<div className="lfr-cmp__content-gap-matrix-axis-selector">
			<span
				aria-hidden="true"
				className="lfr-cmp__content-gap-matrix-axis-selector-label"
			>
				{label}
			</span>

			<ClayDropDown
				active={active}
				hasLeftSymbols
				onActiveChange={(newActive: boolean) => {
					setActive(newActive);

					if (!newActive) {
						setQuery('');
					}
				}}
				trigger={
					<ClayButton
						aria-label={`${label}: ${selectedVocabulary.name}`}
						borderless
						displayType="secondary"
						size="sm"
					>
						{selectedVocabulary.name}

						<ClayIcon className="c-ml-2" symbol="caret-bottom" />
					</ClayButton>
				}
			>
				<ClayDropDown.Search
					aria-label={Liferay.Language.get('search')}
					onChange={setQuery}
					placeholder={Liferay.Language.get('search')}
					value={query}
				/>

				<ClayDropDown.ItemList>
					<ClayDropDown.Group
						header={Liferay.Language.get('vocabularies')}
					>
						{filteredVocabularies.map((vocabulary) => (
							<ClayDropDown.Item
								active={vocabulary.id === selectedVocabulary.id}
								aria-current={
									vocabulary.id === selectedVocabulary.id
										? 'true'
										: undefined
								}
								key={vocabulary.id}
								onClick={() => {
									setActive(false);
									setQuery('');

									if (
										vocabulary.id !== selectedVocabulary.id
									) {
										onChange(vocabulary);
									}
								}}
								symbolLeft={
									vocabulary.id === selectedVocabulary.id
										? 'check'
										: undefined
								}
							>
								{vocabulary.name}
							</ClayDropDown.Item>
						))}
					</ClayDropDown.Group>

					{!filteredVocabularies.length && (
						<ClayDropDown.Item disabled>
							{Liferay.Language.get('no-results-found')}
						</ClayDropDown.Item>
					)}
				</ClayDropDown.ItemList>
			</ClayDropDown>
		</div>
	);
}

export default function ContentGapMatrixAxisSelectors({
	columnVocabulary,
	onChange,
	rowVocabulary,
	vocabularies,
}: {
	columnVocabulary: MatrixVocabulary;
	onChange: (axes: {
		columnVocabulary: MatrixVocabulary;
		rowVocabulary: MatrixVocabulary;
	}) => void;
	rowVocabulary: MatrixVocabulary;
	vocabularies: MatrixVocabulary[];
}) {
	return (
		<div className="lfr-cmp__content-gap-matrix-axis-selectors">
			<AxisSelector
				label={Liferay.Language.get('rows')}
				onChange={(vocabulary) =>
					onChange({columnVocabulary, rowVocabulary: vocabulary})
				}
				selectedVocabulary={rowVocabulary}
				vocabularies={vocabularies}
			/>

			<ClayTooltipProvider>
				<ClayButtonWithIcon
					aria-label={Liferay.Language.get('swap-axis')}
					borderless
					displayType="secondary"
					onClick={() =>
						onChange({
							columnVocabulary: rowVocabulary,
							rowVocabulary: columnVocabulary,
						})
					}
					size="sm"
					symbol="change"
					title={Liferay.Language.get('swap-axis')}
				/>
			</ClayTooltipProvider>

			<AxisSelector
				label={Liferay.Language.get('columns')}
				onChange={(vocabulary) =>
					onChange({columnVocabulary: vocabulary, rowVocabulary})
				}
				selectedVocabulary={columnVocabulary}
				vocabularies={vocabularies}
			/>
		</div>
	);
}
