/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

const MARKERS = ['**', '*', '`'];

export default function closeMarkdown(markdown: string): string {
	let completedMarkdown = markdown.replace(/\[[^\]]*(\]\([^)]*)?$/, '');

	let unmarkedMarkdown = completedMarkdown.replace(/^[ \t]*\* /gm, '');

	for (const marker of MARKERS) {
		const parts = unmarkedMarkdown.split(marker);

		if (parts.length % 2 === 0) {
			completedMarkdown = completedMarkdown.trimEnd();

			completedMarkdown =
				completedMarkdown.endsWith(marker) &&
				unmarkedMarkdown.trimEnd().endsWith(marker)
					? completedMarkdown.slice(0, -marker.length).trimEnd()
					: completedMarkdown + marker;
		}

		unmarkedMarkdown = parts.join('');
	}

	return completedMarkdown;
}
