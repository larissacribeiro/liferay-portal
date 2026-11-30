/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

package com.liferay.content.marketing.platform.web.internal.fragment.renderer.test;

import com.liferay.arquillian.extension.junit.bridge.junit.Arquillian;
import com.liferay.content.marketing.platform.test.util.CMPTestUtil;
import com.liferay.fragment.renderer.FragmentRenderer;
import com.liferay.portal.kernel.json.JSONArray;
import com.liferay.portal.kernel.json.JSONObject;
import com.liferay.portal.kernel.model.Group;
import com.liferay.portal.kernel.test.rule.AggregateTestRule;
import com.liferay.portal.test.rule.Inject;
import com.liferay.portal.test.rule.LiferayIntegrationTestRule;
import com.liferay.portal.test.rule.PermissionCheckerMethodTestRule;

import java.util.Map;

import org.junit.Assert;
import org.junit.ClassRule;
import org.junit.Rule;
import org.junit.Test;
import org.junit.runner.RunWith;

/**
 * @author Yuri Monteiro
 */
@RunWith(Arquillian.class)
public class CategorizationComponentSectionFragmentRendererTest
	extends BaseComponentSectionFragmentRendererTestCase {

	@ClassRule
	@Rule
	public static final AggregateTestRule aggregateTestRule =
		new AggregateTestRule(
			new LiferayIntegrationTestRule(),
			PermissionCheckerMethodTestRule.INSTANCE);

	@Test
	public void testGetProps() throws Exception {
		Group group = CMPTestUtil.getOrAddGroup(
			CategorizationComponentSectionFragmentRendererTest.class);

		themeDisplay.setSiteGroupId(group.getGroupId());

		Map<String, Object> props = getProps();

		Assert.assertEquals(
			themeDisplay.getScopeGroupId(), props.get("cmsGroupId"));
		Assert.assertTrue((boolean)props.get("hasUpdatePermission"));
		Assert.assertArrayEquals(
			new String[0], (String[])props.get("objectEntryKeywords"));
		Assert.assertEquals(
			cmpProjectObjectEntry.getGroupId(), props.get("projectGroupId"));

		JSONArray vocabulariesJSONArray = (JSONArray)props.get("vocabularies");

		_assertVocabularyJSONObject(
			"L_CMP_PERSONAS", vocabulariesJSONArray.getJSONObject(0));
		_assertVocabularyJSONObject(
			"L_CMP_FUNNEL_STAGE", vocabulariesJSONArray.getJSONObject(1));
	}

	@Test
	public void testGetPropsWithCMPProjectObjectEntry() throws Exception {
		Map<String, Object> props = getProps();

		Assert.assertEquals(
			cmpProjectObjectEntry.getGroupId(), props.get("projectGroupId"));

		testGetPropsWithCMPTaskObjectEntry();
		testGetPropsWithCMSObjectEntry();
	}

	@Override
	protected FragmentRenderer getFragmentRenderer() {
		return _fragmentRenderer;
	}

	private void _assertVocabularyJSONObject(
		String externalReferenceCode, JSONObject vocabularyJSONObject) {

		Assert.assertEquals(
			externalReferenceCode,
			vocabularyJSONObject.getString("externalReferenceCode"));

		JSONArray selectedCategoriesJSONArray =
			vocabularyJSONObject.getJSONArray("selectedCategories");

		Assert.assertEquals(0, selectedCategoriesJSONArray.length());
	}

	@Inject(
		filter = "component.name=com.liferay.content.marketing.platform.web.internal.fragment.renderer.CategorizationComponentSectionFragmentRenderer"
	)
	private FragmentRenderer _fragmentRenderer;

}