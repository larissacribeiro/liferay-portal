/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

package com.liferay.site.cms.site.initializer.internal.frontend.data.set.filter;

import com.liferay.asset.kernel.model.AssetCategory;
import com.liferay.asset.kernel.model.AssetVocabulary;
import com.liferay.asset.kernel.model.AssetVocabularyConstants;
import com.liferay.frontend.data.set.filter.FDSFilter;
import com.liferay.petra.string.StringBundler;
import com.liferay.site.cms.site.initializer.internal.constants.CMSSiteInitializerFDSNames;

import java.util.List;
import java.util.Locale;

import org.osgi.service.component.annotations.Component;

/**
 * @author Larissa Ribeiro
 */
@Component(
	property = {
		"frontend.data.set.name=" + CMSSiteInitializerFDSNames.ALL_RELATED_ASSETS_SECTION,
		"service.ranking:Integer=99"
	},
	service = FDSFilter.class
)
public class AssetCategorySelectionColumnInternalFDSFilter
	extends BaseAssetCategorySelectionFDSFilter {

	@Override
	public String getId() {
		return "cmpColumnInternalCategoryIds";
	}

	@Override
	public String getLabel() {
		return "columns";
	}

	@Override
	protected List<AssetVocabulary> getAssetVocabularies(long groupId) {
		return assetVocabularyLocalService.getGroupVocabularies(
			new long[] {groupId},
			new int[] {AssetVocabularyConstants.VISIBILITY_TYPE_INTERNAL});
	}

	@Override
	protected String getSelectionFDSFilterItemLabel(
		AssetCategory assetCategory, AssetVocabulary assetVocabulary,
		Locale locale) {

		return StringBundler.concat(
			assetCategory.getTitle(locale), " (",
			assetVocabulary.getTitle(locale), ")");
	}

}