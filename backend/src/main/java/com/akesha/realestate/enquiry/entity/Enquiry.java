package com.akesha.realestate.enquiry.entity;

import com.akesha.realestate.common.entity.BaseEntity;
import com.akesha.realestate.category.entity.PropertyCategory;
import com.akesha.realestate.property.entity.Property;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "enquiry")
public class Enquiry extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", foreignKey = @ForeignKey(name = "fk_enquiry_property"))
    private Property property;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "preferred_category_id", foreignKey = @ForeignKey(name = "fk_enquiry_preferred_category"))
    private PropertyCategory preferredCategory;

    @Column(name = "preferred_location", length = 240)
    private String preferredLocation;

    @Column(length = 100)
    private String budget;

    @Column(name = "privacy_consent", nullable = false)
    private boolean privacyConsent;

    @Column(name = "privacy_consented_at")
    private Instant privacyConsentedAt;

    @Column(name = "contact_name", nullable = false, length = 140)
    private String contactName;

    @Column(name = "mobile_number", nullable = false, length = 20)
    private String mobileNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "enquiry_type", nullable = false, length = 40)
    private EnquiryType enquiryType;

    @Column(columnDefinition = "text")
    private String message;

    @Column(name = "internal_notes", columnDefinition = "text")
    private String internalNotes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EnquiryStatus status = EnquiryStatus.NEW;

    protected Enquiry() {}

    public Enquiry(Property property, PropertyCategory preferredCategory, String contactName, String mobileNumber,
                   EnquiryType enquiryType, String preferredLocation, String budget, String message,
                   boolean privacyConsent, Instant privacyConsentedAt) {
        this.property = property;
        this.preferredCategory = preferredCategory;
        this.contactName = contactName;
        this.mobileNumber = mobileNumber;
        this.enquiryType = enquiryType;
        this.preferredLocation = preferredLocation;
        this.budget = budget;
        this.message = message;
        this.privacyConsent = privacyConsent;
        this.privacyConsentedAt = privacyConsentedAt;
    }

    public void setStatus(EnquiryStatus status) { this.status = status; }
    public Property getProperty() { return property; }
    public PropertyCategory getPreferredCategory() { return preferredCategory; }
    public String getPreferredLocation() { return preferredLocation; }
    public String getBudget() { return budget; }
    public boolean isPrivacyConsent() { return privacyConsent; }
    public Instant getPrivacyConsentedAt() { return privacyConsentedAt; }
    public String getContactName() { return contactName; }
    public String getMobileNumber() { return mobileNumber; }
    public EnquiryType getEnquiryType() { return enquiryType; }
    public String getMessage() { return message; }
    public String getInternalNotes() { return internalNotes; }
    public void setInternalNotes(String internalNotes) { this.internalNotes = internalNotes; }
    public EnquiryStatus getStatus() { return status; }
}
