package com.akesha.realestate.listingrequest.entity;

import com.akesha.realestate.category.entity.PropertyCategory;
import com.akesha.realestate.common.entity.BaseEntity;
import com.akesha.realestate.property.entity.Property;
import com.akesha.realestate.property.entity.PropertyOfferType;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "listing_request")
public class ListingRequest extends BaseEntity {
    @Column(name = "owner_name", nullable = false, length = 140) private String ownerName;
    @Column(name = "mobile_number", nullable = false, length = 20) private String mobileNumber;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false, foreignKey = @ForeignKey(name = "fk_listing_request_category"))
    private PropertyCategory category;
    @Enumerated(EnumType.STRING) @Column(name = "offer_type", nullable = false, length = 16)
    private PropertyOfferType offerType;
    @Column(nullable = false, length = 180) private String title;
    @Column(nullable = false, length = 240) private String location;
    @Column(precision = 14, scale = 2) private BigDecimal price;
    @Column(columnDefinition = "text") private String description;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private ListingRequestStatus status = ListingRequestStatus.PENDING;
    @Column(name = "review_note", length = 1000) private String reviewNote;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_property_id", foreignKey = @ForeignKey(name = "fk_listing_request_property"))
    private Property createdProperty;

    protected ListingRequest() {}
    public ListingRequest(String ownerName, String mobileNumber, PropertyCategory category, PropertyOfferType offerType,
                          String title, String location, BigDecimal price, String description) {
        this.ownerName = ownerName; this.mobileNumber = mobileNumber; this.category = category;
        this.offerType = offerType; this.title = title; this.location = location; this.price = price; this.description = description;
    }
    public void decide(ListingRequestStatus status, String note, Property createdProperty) {
        this.status = status; this.reviewNote = note; this.createdProperty = createdProperty;
    }
    public void setCreatedProperty(Property createdProperty) { this.createdProperty = createdProperty; }
    public String getOwnerName() { return ownerName; }
    public String getMobileNumber() { return mobileNumber; }
    public PropertyCategory getCategory() { return category; }
    public PropertyOfferType getOfferType() { return offerType; }
    public String getTitle() { return title; }
    public String getLocation() { return location; }
    public BigDecimal getPrice() { return price; }
    public String getDescription() { return description; }
    public ListingRequestStatus getStatus() { return status; }
    public String getReviewNote() { return reviewNote; }
    public Property getCreatedProperty() { return createdProperty; }
}
