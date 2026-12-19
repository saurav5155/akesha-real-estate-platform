package com.akesha.realestate.enquiry.dto;

import jakarta.validation.constraints.Size;

public record EnquiryNotesRequest(@Size(max = 10000) String internalNotes) {}
