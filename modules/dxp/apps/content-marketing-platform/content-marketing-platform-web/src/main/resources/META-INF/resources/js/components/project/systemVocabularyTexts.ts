/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

export const SYSTEM_VOCABULARY_TEXTS: Record<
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
