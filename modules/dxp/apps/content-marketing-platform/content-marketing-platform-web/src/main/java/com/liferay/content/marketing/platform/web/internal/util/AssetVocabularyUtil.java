/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

package com.liferay.content.marketing.platform.web.internal.util;

import com.liferay.asset.kernel.model.AssetVocabulary;
import com.liferay.asset.kernel.model.AssetVocabularyGroupRel;
import com.liferay.asset.kernel.service.AssetVocabularyGroupRelLocalServiceUtil;
import com.liferay.asset.kernel.service.AssetVocabularyLocalServiceUtil;
import com.liferay.depot.constants.DepotConstants;
import com.liferay.object.model.ObjectEntry;
import com.liferay.portal.kernel.feature.flag.FeatureFlagManagerUtil;
import com.liferay.portal.kernel.model.GroupConstants;
import com.liferay.portal.kernel.theme.ThemeDisplay;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

/**
 * @author Larissa Ribeiro
 */
public class AssetVocabularyUtil {

	public static List<AssetVocabulary> getProjectAssetVocabularies(
		ObjectEntry objectEntry, ThemeDisplay themeDisplay) {

		List<AssetVocabulary> assetVocabularies = new ArrayList<>();

		for (String externalReferenceCode :
				new String[] {"L_CMP_PERSONAS", "L_CMP_FUNNEL_STAGE"}) {

			AssetVocabulary assetVocabulary =
				AssetVocabularyLocalServiceUtil.
					fetchAssetVocabularyByExternalReferenceCode(
						externalReferenceCode, themeDisplay.getSiteGroupId());

			if (assetVocabulary == null) {
				continue;
			}

			assetVocabularies.add(assetVocabulary);
		}

		if (!FeatureFlagManagerUtil.isEnabled(
				themeDisplay.getCompanyId(), "LPD-101486")) {

			return assetVocabularies;
		}

		Set<Long> assetVocabularyIds = new HashSet<>();

		for (long groupId :
				new long[] {
					GroupConstants.GROUP_ID_ALL,
					ObjectEntryUtil.getProjectGroupId(objectEntry)
				}) {

			for (AssetVocabularyGroupRel assetVocabularyGroupRel :
					AssetVocabularyGroupRelLocalServiceUtil.
						getAssetVocabularyGroupRelsByGroupIdAndDepotEntryType(
							groupId, DepotConstants.TYPE_PROJECT)) {

				assetVocabularyIds.add(
					assetVocabularyGroupRel.getVocabularyId());
			}
		}

		List<AssetVocabulary> scopedAssetVocabularies = new ArrayList<>();

		for (AssetVocabulary assetVocabulary :
				AssetVocabularyLocalServiceUtil.getGroupVocabularies(
					new long[] {themeDisplay.getSiteGroupId()})) {

			if (!assetVocabularyIds.contains(
					assetVocabulary.getVocabularyId()) ||
				Objects.equals(
					assetVocabulary.getExternalReferenceCode(),
					"L_CMP_FUNNEL_STAGE") ||
				Objects.equals(
					assetVocabulary.getExternalReferenceCode(),
					"L_CMP_PERSONAS")) {

				continue;
			}

			scopedAssetVocabularies.add(assetVocabulary);
		}

		scopedAssetVocabularies.sort(
			(assetVocabulary1, assetVocabulary2) -> {
				String title1 = assetVocabulary1.getTitle(
					themeDisplay.getLocale());

				return title1.compareToIgnoreCase(
					assetVocabulary2.getTitle(themeDisplay.getLocale()));
			});

		assetVocabularies.addAll(scopedAssetVocabularies);

		return assetVocabularies;
	}

}