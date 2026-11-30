/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import React from 'react';

import {CELL_TIER_COUNT} from './utils';

export default function ContentGapMatrixLegend() {
	return (
		<div className="lfr-cmp__content-gap-matrix-legend">
			<div className="lfr-cmp__content-gap-matrix-legend-scale">
				<span>{Liferay.Language.get('fewer')}</span>

				{Array.from({length: CELL_TIER_COUNT}, (_, index) => (
					<span
						aria-hidden="true"
						className={`lfr-cmp__content-gap-cell--tier-${
							index + 1
						} lfr-cmp__content-gap-matrix-legend-swatch`}
						key={index}
					/>
				))}

				<span>{Liferay.Language.get('more')}</span>
			</div>

			<div className="lfr-cmp__content-gap-matrix-legend-scale">
				<span
					aria-hidden="true"
					className="lfr-cmp__content-gap-matrix-legend-swatch lfr-cmp__content-gap-matrix-legend-swatch--gap"
				/>

				<span>{Liferay.Language.get('critical-gap')}</span>
			</div>
		</div>
	);
}
