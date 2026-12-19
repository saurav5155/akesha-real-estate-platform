package com.akesha.realestate.category.entity;

import com.akesha.realestate.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "property_category", uniqueConstraints = {
        @UniqueConstraint(name = "uk_property_category_name", columnNames = "name"),
        @UniqueConstraint(name = "uk_property_category_slug", columnNames = "slug")
})
public class PropertyCategory extends BaseEntity {
    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 120)
    private String slug;

    @Column(length = 500)
    private String description;

    @Column(nullable = false)
    private boolean active = true;

    protected PropertyCategory() {}

    public PropertyCategory(String name, String slug, String description) {
        this.name = name;
        this.slug = slug;
        this.description = description;
    }

    public PropertyCategory(String name, String slug, String description, boolean active) {
        this(name, slug, description);
        this.active = active;
    }

    public void update(String name, String slug, String description, boolean active) {
        this.name = name;
        this.slug = slug;
        this.description = description;
        this.active = active;
    }

    public String getName() { return name; }
    public String getSlug() { return slug; }
    public String getDescription() { return description; }
    public boolean isActive() { return active; }
}
