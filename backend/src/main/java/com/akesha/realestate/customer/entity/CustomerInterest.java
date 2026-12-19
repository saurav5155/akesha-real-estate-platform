package com.akesha.realestate.customer.entity;

import com.akesha.realestate.category.entity.PropertyCategory;
import com.akesha.realestate.common.entity.BaseEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "customer_interest", uniqueConstraints = {
        @UniqueConstraint(name = "uk_customer_interest_pair", columnNames = {"customer_id", "category_id"})
})
public class CustomerInterest extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_customer_interest_customer"))
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_customer_interest_category"))
    private PropertyCategory category;

    protected CustomerInterest() {}

    public CustomerInterest(Customer customer, PropertyCategory category) {
        this.customer = customer;
        this.category = category;
    }

    public Customer getCustomer() { return customer; }
    public PropertyCategory getCategory() { return category; }
}
