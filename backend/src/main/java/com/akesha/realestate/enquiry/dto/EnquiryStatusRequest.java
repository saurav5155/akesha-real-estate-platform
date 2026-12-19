package com.akesha.realestate.enquiry.dto;

import com.akesha.realestate.enquiry.entity.EnquiryStatus;
import jakarta.validation.constraints.NotNull;

public record EnquiryStatusRequest(@NotNull EnquiryStatus status) {}
