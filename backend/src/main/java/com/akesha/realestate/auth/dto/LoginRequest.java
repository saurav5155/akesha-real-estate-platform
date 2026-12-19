package com.akesha.realestate.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(@NotBlank @Size(max = 80) String username,
                           @NotBlank @Size(max = 100) String password) {}
