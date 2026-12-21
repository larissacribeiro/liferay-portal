/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {useCallback, useEffect, useRef, useState} from 'react';

import {Message} from './types';
import getNextLength from './utils/getNextLength';

const WORDS_PER_SECOND = 15;

export interface RevealingAnswer {
	text: string;
}

export default function useAnswerReveal(
	onAnswerRevealed: (message: Message) => void
) {
	const [revealingAnswer, setRevealingAnswer] =
		useState<RevealingAnswer | null>(null);

	const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
	const messageRef = useRef<Message | null>(null);
	const onAnswerRevealedRef = useRef(onAnswerRevealed);
	const revealedLengthRef = useRef<number>(0);

	useEffect(() => {
		onAnswerRevealedRef.current = onAnswerRevealed;
	}, [onAnswerRevealed]);

	const resetAnswerReveal = useCallback(() => {
		messageRef.current = null;
		revealedLengthRef.current = 0;

		if (intervalRef.current) {
			clearInterval(intervalRef.current);

			intervalRef.current = null;
		}

		setRevealingAnswer(null);
	}, []);

	useEffect(() => resetAnswerReveal, [resetAnswerReveal]);

	const finishRevealing = useCallback(() => {
		const message = messageRef.current;

		if (!message) {
			return;
		}

		resetAnswerReveal();

		onAnswerRevealedRef.current(message);
	}, [resetAnswerReveal]);

	const revealAnswer = useCallback(
		(message: Message) => {
			finishRevealing();

			messageRef.current = message;

			setRevealingAnswer({text: ''});

			intervalRef.current = setInterval(() => {
				const length = document.hidden
					? message.text.length
					: getNextLength(revealedLengthRef.current, message.text);

				if (length === message.text.length) {
					finishRevealing();

					return;
				}

				revealedLengthRef.current = length;

				setRevealingAnswer({text: message.text.slice(0, length)});
			}, 1000 / WORDS_PER_SECOND);
		},
		[finishRevealing]
	);

	return {
		finishRevealing,
		resetAnswerReveal,
		revealAnswer,
		revealingAnswer,
	};
}
