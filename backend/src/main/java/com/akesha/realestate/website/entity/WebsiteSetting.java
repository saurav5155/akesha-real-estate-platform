package com.akesha.realestate.website.entity;

import com.akesha.realestate.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "website_setting", uniqueConstraints = {
        @UniqueConstraint(name = "uk_website_setting_key", columnNames = "setting_key")
})
public class WebsiteSetting extends BaseEntity {
    @Column(name = "setting_key", nullable = false, length = 100)
    private String key;

    @Column(name = "setting_value", nullable = false, columnDefinition = "text")
    private String value;

    protected WebsiteSetting() {}

    public WebsiteSetting(String key, String value) {
        this.key = key;
        this.value = value;
    }

    public void setValue(String value) { this.value = value; }
    public String getKey() { return key; }
    public String getValue() { return value; }
}
