/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

package com.liferay.content.marketing.platform.rest.client.serdes.v1_0;

import com.liferay.content.marketing.platform.rest.client.dto.v1_0.ColumnCategory;
import com.liferay.content.marketing.platform.rest.client.dto.v1_0.ContentCoverage;
import com.liferay.content.marketing.platform.rest.client.dto.v1_0.ContentCoverageEntry;
import com.liferay.content.marketing.platform.rest.client.dto.v1_0.RowCategory;
import com.liferay.content.marketing.platform.rest.client.json.BaseJSONParser;

import jakarta.annotation.Generated;

import java.util.Collection;
import java.util.Iterator;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.TreeMap;

/**
 * @author Carolina Barbosa
 * @generated
 */
@Generated("")
public class ContentCoverageSerDes {

	public static ContentCoverage toDTO(String json) {
		ContentCoverageJSONParser contentCoverageJSONParser =
			new ContentCoverageJSONParser();

		return contentCoverageJSONParser.parseToDTO(json);
	}

	public static ContentCoverage[] toDTOs(String json) {
		ContentCoverageJSONParser contentCoverageJSONParser =
			new ContentCoverageJSONParser();

		return contentCoverageJSONParser.parseToDTOs(json);
	}

	public static String toJSON(ContentCoverage contentCoverage) {
		if (contentCoverage == null) {
			return "null";
		}

		StringBuilder sb = new StringBuilder();

		sb.append("{");

		if (contentCoverage.getAssetCount() != null) {
			if (sb.length() > 1) {
				sb.append(", ");
			}

			sb.append("\"assetCount\": ");

			sb.append(contentCoverage.getAssetCount());
		}

		if (contentCoverage.getColumnCategories() != null) {
			if (sb.length() > 1) {
				sb.append(", ");
			}

			sb.append("\"columnCategories\": ");

			sb.append("[");

			for (int i = 0; i < contentCoverage.getColumnCategories().length;
				 i++) {

				sb.append(
					String.valueOf(contentCoverage.getColumnCategories()[i]));

				if ((i + 1) < contentCoverage.getColumnCategories().length) {
					sb.append(", ");
				}
			}

			sb.append("]");
		}

		if (contentCoverage.getContentCoverageEntries() != null) {
			if (sb.length() > 1) {
				sb.append(", ");
			}

			sb.append("\"contentCoverageEntries\": ");

			sb.append("[");

			for (int i = 0;
				 i < contentCoverage.getContentCoverageEntries().length; i++) {

				sb.append(
					String.valueOf(
						contentCoverage.getContentCoverageEntries()[i]));

				if ((i + 1) <
						contentCoverage.getContentCoverageEntries().length) {

					sb.append(", ");
				}
			}

			sb.append("]");
		}

		if (contentCoverage.getRowCategories() != null) {
			if (sb.length() > 1) {
				sb.append(", ");
			}

			sb.append("\"rowCategories\": ");

			sb.append("[");

			for (int i = 0; i < contentCoverage.getRowCategories().length;
				 i++) {

				sb.append(
					String.valueOf(contentCoverage.getRowCategories()[i]));

				if ((i + 1) < contentCoverage.getRowCategories().length) {
					sb.append(", ");
				}
			}

			sb.append("]");
		}

		sb.append("}");

		return sb.toString();
	}

	public static Map<String, Object> toMap(String json) {
		ContentCoverageJSONParser contentCoverageJSONParser =
			new ContentCoverageJSONParser();

		return contentCoverageJSONParser.parseToMap(json);
	}

	public static Map<String, String> toMap(ContentCoverage contentCoverage) {
		if (contentCoverage == null) {
			return null;
		}

		Map<String, String> map = new TreeMap<>();

		if (contentCoverage.getAssetCount() == null) {
			map.put("assetCount", null);
		}
		else {
			map.put(
				"assetCount", String.valueOf(contentCoverage.getAssetCount()));
		}

		if (contentCoverage.getColumnCategories() == null) {
			map.put("columnCategories", null);
		}
		else {
			map.put(
				"columnCategories",
				String.valueOf(contentCoverage.getColumnCategories()));
		}

		if (contentCoverage.getContentCoverageEntries() == null) {
			map.put("contentCoverageEntries", null);
		}
		else {
			map.put(
				"contentCoverageEntries",
				String.valueOf(contentCoverage.getContentCoverageEntries()));
		}

		if (contentCoverage.getRowCategories() == null) {
			map.put("rowCategories", null);
		}
		else {
			map.put(
				"rowCategories",
				String.valueOf(contentCoverage.getRowCategories()));
		}

		return map;
	}

	public static class ContentCoverageJSONParser
		extends BaseJSONParser<ContentCoverage> {

		@Override
		protected ContentCoverage createDTO() {
			return new ContentCoverage();
		}

		@Override
		protected ContentCoverage[] createDTOArray(int size) {
			return new ContentCoverage[size];
		}

		@Override
		protected boolean parseMaps(String jsonParserFieldName) {
			if (Objects.equals(jsonParserFieldName, "assetCount")) {
				return false;
			}
			else if (Objects.equals(jsonParserFieldName, "columnCategories")) {
				return false;
			}
			else if (Objects.equals(
						jsonParserFieldName, "contentCoverageEntries")) {

				return false;
			}
			else if (Objects.equals(jsonParserFieldName, "rowCategories")) {
				return false;
			}

			return false;
		}

		@Override
		protected void setField(
			ContentCoverage contentCoverage, String jsonParserFieldName,
			Object jsonParserFieldValue) {

			if (Objects.equals(jsonParserFieldName, "assetCount")) {
				if (jsonParserFieldValue != null) {
					contentCoverage.setAssetCount(
						Long.valueOf((String)jsonParserFieldValue));
				}
			}
			else if (Objects.equals(jsonParserFieldName, "columnCategories")) {
				if (jsonParserFieldValue != null) {
					Object[] jsonParserFieldValues =
						(Object[])jsonParserFieldValue;

					ColumnCategory[] columnCategoriesArray =
						new ColumnCategory[jsonParserFieldValues.length];

					for (int i = 0; i < columnCategoriesArray.length; i++) {
						columnCategoriesArray[i] = ColumnCategorySerDes.toDTO(
							(String)jsonParserFieldValues[i]);
					}

					contentCoverage.setColumnCategories(columnCategoriesArray);
				}
			}
			else if (Objects.equals(
						jsonParserFieldName, "contentCoverageEntries")) {

				if (jsonParserFieldValue != null) {
					Object[] jsonParserFieldValues =
						(Object[])jsonParserFieldValue;

					ContentCoverageEntry[] contentCoverageEntriesArray =
						new ContentCoverageEntry[jsonParserFieldValues.length];

					for (int i = 0; i < contentCoverageEntriesArray.length;
						 i++) {

						contentCoverageEntriesArray[i] =
							ContentCoverageEntrySerDes.toDTO(
								(String)jsonParserFieldValues[i]);
					}

					contentCoverage.setContentCoverageEntries(
						contentCoverageEntriesArray);
				}
			}
			else if (Objects.equals(jsonParserFieldName, "rowCategories")) {
				if (jsonParserFieldValue != null) {
					Object[] jsonParserFieldValues =
						(Object[])jsonParserFieldValue;

					RowCategory[] rowCategoriesArray =
						new RowCategory[jsonParserFieldValues.length];

					for (int i = 0; i < rowCategoriesArray.length; i++) {
						rowCategoriesArray[i] = RowCategorySerDes.toDTO(
							(String)jsonParserFieldValues[i]);
					}

					contentCoverage.setRowCategories(rowCategoriesArray);
				}
			}
		}

	}

	private static String _escape(Object object) {
		String string = String.valueOf(object);

		for (String[] strings : BaseJSONParser.JSON_ESCAPE_STRINGS) {
			string = string.replace(strings[0], strings[1]);
		}

		return string;
	}

	private static String _toJSON(Map<String, ?> map) {
		StringBuilder sb = new StringBuilder("{");

		@SuppressWarnings("unchecked")
		Set set = map.entrySet();

		@SuppressWarnings("unchecked")
		Iterator<Map.Entry<String, ?>> iterator = set.iterator();

		while (iterator.hasNext()) {
			Map.Entry<String, ?> entry = iterator.next();

			sb.append("\"");
			sb.append(entry.getKey());
			sb.append("\": ");

			Object value = entry.getValue();

			sb.append(_toJSON(value));

			if (iterator.hasNext()) {
				sb.append(", ");
			}
		}

		sb.append("}");

		return sb.toString();
	}

	private static String _toJSON(Object value) {
		if (value == null) {
			return "null";
		}

		if (value instanceof Collection) {
			Collection<?> collection = (Collection<?>)value;

			return _toJSON(collection.toArray());
		}

		if (value instanceof Map) {
			return _toJSON((Map)value);
		}

		Class<?> clazz = value.getClass();

		if (clazz.isArray()) {
			StringBuilder sb = new StringBuilder("[");

			Object[] values = (Object[])value;

			for (int i = 0; i < values.length; i++) {
				sb.append(_toJSON(values[i]));

				if ((i + 1) < values.length) {
					sb.append(", ");
				}
			}

			sb.append("]");

			return sb.toString();
		}

		if (value instanceof String) {
			return "\"" + _escape(value) + "\"";
		}

		return String.valueOf(value);
	}

}
// LIFERAY-REST-BUILDER-HASH:-2074362040