package com.akesha.realestate.property.entity;

import com.akesha.realestate.admin.entity.AdminAccount;
import com.akesha.realestate.category.entity.PropertyCategory;
import com.akesha.realestate.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.math.BigDecimal;

@Entity
@Table(name = "property", uniqueConstraints = {
        @UniqueConstraint(name = "uk_property_slug", columnNames = "slug")
})
public class Property extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_property_category"))
    private PropertyCategory category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_admin_id",
            foreignKey = @ForeignKey(name = "fk_property_created_by_admin"))
    private AdminAccount createdBy;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(nullable = false, length = 200)
    private String slug;

    @Column(nullable = false, length = 240)
    private String location;

    @Column(precision = 14, scale = 2)
    private BigDecimal price;

    @Column(nullable = false, length = 3)
    private String currency = "INR";

    @Column(name = "short_description", length = 500)
    private String shortDescription;

    @Column(columnDefinition = "text")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "offer_type", nullable = false, length = 16)
    private PropertyOfferType offerType = PropertyOfferType.SALE;

    @Column(nullable = false)
    private boolean featured;

    @Column(name = "is_demo", nullable = false)
    private boolean demo;

    @Column
    private Integer bedrooms;

    @Column
    private Integer bathrooms;

    @Column(precision = 12, scale = 2)
    private BigDecimal area;

    @Column(name = "area_unit", length = 16)
    private String areaUnit;

    @Enumerated(EnumType.STRING)
    @Column(name = "availability_status", nullable = false, length = 30)
    private PropertyAvailability availabilityStatus = PropertyAvailability.AVAILABLE;

    @Enumerated(EnumType.STRING)
    @Column(name = "publication_status", nullable = false, length = 20)
    private PropertyPublicationStatus publicationStatus = PropertyPublicationStatus.DRAFT;

    protected Property() {}

    public Property(PropertyCategory category, String title, String slug, String location,
                    BigDecimal price, String currency, String shortDescription, String description) {
        this(category, title, slug, location, price, currency, shortDescription, description, PropertyOfferType.SALE);
    }

    public Property(PropertyCategory category, String title, String slug, String location,
                    BigDecimal price, String currency, String shortDescription, String description, PropertyOfferType offerType) {
        this(category, title, slug, location, price, currency, shortDescription, description, offerType, null, null, null, null);
    }

    public Property(PropertyCategory category, String title, String slug, String location,
                    BigDecimal price, String currency, String shortDescription, String description,
                    PropertyOfferType offerType, Integer bedrooms, Integer bathrooms, BigDecimal area, String areaUnit) {
        this.category = category;
        this.title = title;
        this.slug = slug;
        this.location = location;
        this.price = price;
        this.currency = currency == null || currency.isBlank() ? "INR" : currency;
        this.shortDescription = shortDescription;
        this.description = description;
        this.offerType = offerType == null ? PropertyOfferType.SALE : offerType;
        setDetails(bedrooms, bathrooms, area, areaUnit);
    }

    public void update(PropertyCategory category, String title, String slug, String location,
                       BigDecimal price, String currency, String shortDescription, String description) {
        update(category, title, slug, location, price, currency, shortDescription, description, this.offerType);
    }

    public void update(PropertyCategory category, String title, String slug, String location,
                       BigDecimal price, String currency, String shortDescription, String description, PropertyOfferType offerType) {
        update(category, title, slug, location, price, currency, shortDescription, description,
                offerType, bedrooms, bathrooms, area, areaUnit);
    }

    public void update(PropertyCategory category, String title, String slug, String location,
                       BigDecimal price, String currency, String shortDescription, String description,
                       PropertyOfferType offerType, Integer bedrooms, Integer bathrooms,
                       BigDecimal area, String areaUnit) {
        this.category = category;
        this.title = title;
        this.slug = slug;
        this.location = location;
        this.price = price;
        this.currency = currency == null || currency.isBlank() ? "INR" : currency;
        this.shortDescription = shortDescription;
        this.description = description;
        this.offerType = offerType == null ? PropertyOfferType.SALE : offerType;
        setDetails(bedrooms, bathrooms, area, areaUnit);
    }

    private void setDetails(Integer bedrooms, Integer bathrooms, BigDecimal area, String areaUnit) {
        this.bedrooms = bedrooms;
        this.bathrooms = bathrooms;
        this.area = area;
        this.areaUnit = area == null ? null : areaUnit;
    }

    public void setFeatured(boolean featured) { this.featured = featured; }
    public void setAvailabilityStatus(PropertyAvailability value) { this.availabilityStatus = value; }
    public void setPublicationStatus(PropertyPublicationStatus value) { this.publicationStatus = value; }
    public PropertyCategory getCategory() { return category; }
    public String getTitle() { return title; }
    public String getSlug() { return slug; }
    public String getLocation() { return location; }
    public BigDecimal getPrice() { return price; }
    public String getCurrency() { return currency; }
    public String getShortDescription() { return shortDescription; }
    public String getDescription() { return description; }
    public PropertyOfferType getOfferType() { return offerType; }
    public boolean isFeatured() { return featured; }
    public boolean isDemo() { return demo; }
    public Integer getBedrooms() { return bedrooms; }
    public Integer getBathrooms() { return bathrooms; }
    public BigDecimal getArea() { return area; }
    public String getAreaUnit() { return areaUnit; }
    public PropertyAvailability getAvailabilityStatus() { return availabilityStatus; }
    public PropertyPublicationStatus getPublicationStatus() { return publicationStatus; }
}
