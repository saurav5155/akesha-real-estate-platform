package com.akesha.realestate.auth.service;

import com.akesha.realestate.admin.entity.AdminAccount;
import com.akesha.realestate.admin.repository.AdminAccountRepository;
import java.nio.charset.StandardCharsets;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class AdminAccountBootstrap implements ApplicationRunner {
    private final AdminAccountRepository admins;
    private final PasswordEncoder passwordEncoder;
    private final String username;
    private final String password;

    public AdminAccountBootstrap(AdminAccountRepository admins, PasswordEncoder passwordEncoder,
                                 @Value("${security.bootstrap.username:}") String username,
                                 @Value("${security.bootstrap.password:}") String password) {
        this.admins = admins;
        this.passwordEncoder = passwordEncoder;
        this.username = username;
        this.password = password;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (username.isBlank() && password.isBlank()) return;
        if (username.isBlank() || password.isBlank()) {
            throw new IllegalStateException("Set both ADMIN_BOOTSTRAP_USERNAME and ADMIN_BOOTSTRAP_PASSWORD, or neither");
        }
        int passwordBytes = password.getBytes(StandardCharsets.UTF_8).length;
        if (username.length() > 80 || passwordBytes < 12 || passwordBytes > 72) {
            throw new IllegalStateException("Bootstrap username must be at most 80 characters and BCrypt password 12–72 UTF-8 bytes");
        }
        if (!admins.existsByUsername(username)) {
            admins.save(new AdminAccount(username, passwordEncoder.encode(password)));
        }
    }
}
