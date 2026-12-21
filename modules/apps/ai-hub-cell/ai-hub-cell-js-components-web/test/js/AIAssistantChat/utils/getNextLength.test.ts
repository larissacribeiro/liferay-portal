/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import getNextLength from '../../../../src/main/resources/META-INF/resources/js/AIAssistantChat/utils/getNextLength';

describe('getNextLength', () => {
	it('returns the length of the text when no word is left', () => {
		expect(getNextLength(11, 'Hello world  \n')).toBe(14);
	});

	it('returns the length up to the end of the next word', () => {
		expect(getNextLength(0, 'Hello big world')).toBe(5);
		expect(getNextLength(5, 'Hello big world')).toBe(9);
	});
});
