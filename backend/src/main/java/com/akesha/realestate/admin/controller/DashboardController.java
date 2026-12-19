package com.akesha.realestate.admin.controller;

import com.akesha.realestate.admin.dto.DashboardSummaryResponse;
import com.akesha.realestate.admin.service.DashboardService;
import com.akesha.realestate.admin.service.AdminActivityService;
import com.akesha.realestate.admin.dto.AdminActivityResponse;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/dashboard")
public class DashboardController {
    private final DashboardService service;
    private final AdminActivityService activities;
    public DashboardController(DashboardService service, AdminActivityService activities) { this.service = service; this.activities = activities; }

    @GetMapping("/summary")
    public DashboardSummaryResponse summary() { return service.summary(); }

    @GetMapping("/activity")
    public List<AdminActivityResponse> activity() { return activities.recent(); }
}
