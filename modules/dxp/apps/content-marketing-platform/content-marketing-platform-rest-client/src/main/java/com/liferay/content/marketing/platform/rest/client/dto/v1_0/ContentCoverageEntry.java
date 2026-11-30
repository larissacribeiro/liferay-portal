/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

package com.liferay.content.marketing.platform.rest.client.dto.v1_0;

import com.liferay.content.marketing.platform.rest.client.function.UnsafeSupplier;
import com.liferay.content.marketing.platform.rest.client.serdes.v1_0.ContentCoverageEntrySerDes;

import jakarta.annotation.Generated;

import java.io.Serializable;

import java.util.Objects;

/**
 * @author Carolina Barbosa
 * @generated
 */
@Generated("")
public class ContentCoverageEntry implements Cloneable, Serializable {

	public static ContentCoverageEntry toDTO(String json) {
		return ContentCoverageEntrySerDes.toDTO(json);
	}

	public Long getAssetCount() {
		return assetCount;
	}

	public void setAssetCount(Long assetCount) {
		this.assetCount = assetCount;
	}

	public void setAssetCount(
		UnsafeSupplier<Long, Exception> assetCountUnsafeSupplier) {

		try {
			assetCount = assetCountUnsafeSupplier.get();
		}
		catch (Exception e) {
			throw new RuntimeException(e);
		}
	}

	protected Long assetCount;

	public Long getColumnCategoryId() {
		return columnCategoryId;
	}

	public void setColumnCategoryId(Long columnCategoryId) {
		this.columnCategoryId = columnCategoryId;
	}

	public void setColumnCategoryId(
		UnsafeSupplier<Long, Exception> columnCategoryIdUnsafeSupplier) {

		try {
			columnCategoryId = columnCategoryIdUnsafeSupplier.get();
		}
		catch (Exception e) {
			throw new RuntimeException(e);
		}
	}

	protected Long columnCategoryId;

	public Long getRowCategoryId() {
		return rowCategoryId;
	}

	public void setRowCategoryId(Long rowCategoryId) {
		this.rowCategoryId = rowCategoryId;
	}

	public void setRowCategoryId(
		UnsafeSupplier<Long, Exception> rowCategoryIdUnsafeSupplier) {

		try {
			rowCategoryId = rowCategoryIdUnsafeSupplier.get();
		}
		catch (Exception e) {
			throw new RuntimeException(e);
		}
	}

	protected Long rowCategoryId;

	@Override
	public ContentCoverageEntry clone() throws CloneNotSupportedException {
		return (ContentCoverageEntry)super.clone();
	}

	@Override
	public boolean equals(Object object) {
		if (this == object) {
			return true;
		}

		if (!(object instanceof ContentCoverageEntry)) {
			return false;
		}

		ContentCoverageEntry contentCoverageEntry =
			(ContentCoverageEntry)object;

		return Objects.equals(toString(), contentCoverageEntry.toString());
	}

	@Override
	public int hashCode() {
		String string = toString();

		return string.hashCode();
	}

	public String toString() {
		return ContentCoverageEntrySerDes.toJSON(this);
	}

}
// LIFERAY-REST-BUILDER-HASH:-353211513