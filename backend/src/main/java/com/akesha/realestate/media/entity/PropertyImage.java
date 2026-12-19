package com.akesha.realestate.media.entity;

import com.akesha.realestate.common.entity.BaseEntity;
import com.akesha.realestate.property.entity.Property;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "property_image", uniqueConstraints = {
        @UniqueConstraint(name = "uk_property_image_imagekit_file", columnNames = "imagekit_file_id")
})
public class PropertyImage extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "property_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_property_image_property"))
    private Property property;

    @Column(name = "imagekit_file_id", nullable = false, length = 120)
    private String imageKitFileId;

    @Column(name = "imagekit_asset_path", nullable = false, length = 500)
    private String imageKitAssetPath;

    @Column(name = "delivery_url", nullable = false, length = 1000)
    private String deliveryUrl;

    @Column(name = "thumbnail_url", length = 1000)
    private String thumbnailUrl;

    @Column(name = "file_name", nullable = false, length = 255)
    private String fileName;

    @Column(name = "mime_type", nullable = false, length = 120)
    private String mimeType;

    @Column(name = "file_size", nullable = false)
    private long fileSize;

    private Integer width;
    private Integer height;

    @Column(name = "is_primary", nullable = false)
    private boolean primary;

    @Column(name = "display_order", nullable = false)
    private int displayOrder;

    protected PropertyImage() {}

    public PropertyImage(Property property, String imageKitFileId, String imageKitAssetPath,
                         String deliveryUrl, String thumbnailUrl, String fileName, String mimeType,
                         long fileSize, Integer width, Integer height, int displayOrder, boolean primary) {
        this.property = property;
        this.imageKitFileId = imageKitFileId;
        this.imageKitAssetPath = imageKitAssetPath;
        this.deliveryUrl = deliveryUrl;
        this.thumbnailUrl = thumbnailUrl;
        this.fileName = fileName;
        this.mimeType = mimeType;
        this.fileSize = fileSize;
        this.width = width;
        this.height = height;
        this.displayOrder = displayOrder;
        this.primary = primary;
    }

    public Property getProperty() { return property; }
    public String getImageKitFileId() { return imageKitFileId; }
    public String getDeliveryUrl() { return deliveryUrl; }
    public String getThumbnailUrl() { return thumbnailUrl; }
    public String getFileName() { return fileName; }
    public String getMimeType() { return mimeType; }
    public long getFileSize() { return fileSize; }
    public Integer getWidth() { return width; }
    public Integer getHeight() { return height; }
    public boolean isPrimary() { return primary; }
    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
    public void setPrimary(boolean primary) { this.primary = primary; }
}
