/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

export default function getNextLength(length: number, text: string): number {
	const match = /^\s*\S+/.exec(text.slice(length));

	if (!match) {
		return text.length;
	}

	return length + match[0].length;
}
