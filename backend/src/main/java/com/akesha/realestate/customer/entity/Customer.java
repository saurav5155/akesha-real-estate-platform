package com.akesha.realestate.customer.entity;

import com.akesha.realestate.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.CascadeType;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "customer")
public class Customer extends BaseEntity {
    @Column(nullable = false, length = 140)
    private String name;

    @Column(name = "mobile_number", nullable = false, length = 20)
    private String mobileNumber;

    @Column(name = "preferred_location", length = 240)
    private String preferredLocation;

    @Column(columnDefinition = "text")
    private String notes;

    @OneToMany(mappedBy = "customer", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CustomerInterest> interests = new ArrayList<>();

    protected Customer() {}

    public Customer(String name, String mobileNumber, String preferredLocation, String notes) {
        update(name, mobileNumber, preferredLocation, notes);
    }

    public void update(String name, String mobileNumber, String preferredLocation, String notes) {
        this.name = name;
        this.mobileNumber = mobileNumber;
        this.preferredLocation = preferredLocation;
        this.notes = notes;
    }

    public String getName() { return name; }
    public String getMobileNumber() { return mobileNumber; }
    public String getPreferredLocation() { return preferredLocation; }
    public String getNotes() { return notes; }
    public List<CustomerInterest> getInterests() { return interests; }
    public void clearInterests() { interests.clear(); }
    public void addInterest(CustomerInterest interest) { interests.add(interest); }
    public void removeInterest(CustomerInterest interest) { interests.remove(interest); }
}
