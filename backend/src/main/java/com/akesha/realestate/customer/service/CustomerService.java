package com.akesha.realestate.customer.service;

import com.akesha.realestate.category.repository.PropertyCategoryRepository;
import com.akesha.realestate.common.dto.PageResponse;
import com.akesha.realestate.common.exception.ConflictException;
import com.akesha.realestate.common.exception.ResourceNotFoundException;
import com.akesha.realestate.customer.dto.CustomerRequest;
import com.akesha.realestate.customer.dto.CustomerResponse;
import com.akesha.realestate.customer.entity.Customer;
import com.akesha.realestate.customer.entity.CustomerInterest;
import com.akesha.realestate.customer.repository.CustomerRepository;
import java.util.HashSet;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CustomerService {
    private final CustomerRepository customers;
    private final PropertyCategoryRepository categories;

    public CustomerService(CustomerRepository customers, PropertyCategoryRepository categories) {
        this.customers = customers;
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public PageResponse<CustomerResponse> list(String query, Long categoryId, int page, int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.max(1, Math.min(size, 100)),
                Sort.by(Sort.Direction.DESC, "updatedAt"));
        var result = categoryId != null
                ? customers.findDistinctByInterestsCategoryId(categoryId, pageable)
                : query != null && !query.isBlank()
                    ? customers.findByNameContainingIgnoreCaseOrMobileNumberContaining(query.trim(), query.trim(), pageable)
                    : customers.findAll(pageable);
        return PageResponse.from(result.map(CustomerResponse::from));
    }

    @Transactional(readOnly = true)
    public CustomerResponse get(Long id) { return CustomerResponse.from(findCustomer(id)); }

    @Transactional
    public CustomerResponse create(CustomerRequest request) {
        var customer = customers.save(new Customer(request.name().trim(), request.mobileNumber().trim(),
                request.preferredLocation(), request.notes()));
        replaceInterests(customer, request);
        return CustomerResponse.from(customer);
    }

    @Transactional
    public CustomerResponse update(Long id, CustomerRequest request) {
        var customer = findCustomer(id);
        customer.update(request.name().trim(), request.mobileNumber().trim(),
                request.preferredLocation(), request.notes());
        syncInterests(customer, request);
        return CustomerResponse.from(customer);
    }

    @Transactional
    public void delete(Long id) { customers.delete(findCustomer(id)); }

    private Customer findCustomer(Long id) {
        return customers.findById(id).orElseThrow(() -> new ResourceNotFoundException("Customer", id));
    }

    private void replaceInterests(Customer customer, CustomerRequest request) {
        var ids = request.interestCategoryIds();
        var found = new HashSet<>(categories.findAllById(ids));
        if (found.size() != ids.size()) throw new ResourceNotFoundException("One or more categories", ids);
        for (var category : found) {
            if (!category.isActive()) throw new ConflictException("Customer interests must use active categories");
            customer.addInterest(new CustomerInterest(customer, category));
        }
        customers.save(customer);
    }

    private void syncInterests(Customer customer, CustomerRequest request) {
        var requestedIds = request.interestCategoryIds();
        var found = new HashSet<>(categories.findAllById(requestedIds));
        if (found.size() != requestedIds.size()) {
            throw new ResourceNotFoundException("One or more categories", requestedIds);
        }
        for (var category : found) {
            if (!category.isActive()) throw new ConflictException("Customer interests must use active categories");
        }
        var existing = customer.getInterests().stream().collect(Collectors.toMap(
                interest -> interest.getCategory().getId(), Function.identity()));
        for (var interest : existing.values()) {
            if (!requestedIds.contains(interest.getCategory().getId())) customer.removeInterest(interest);
        }
        for (var category : found) {
            if (!existing.containsKey(category.getId())) customer.addInterest(new CustomerInterest(customer, category));
        }
        customers.save(customer);
    }
}
