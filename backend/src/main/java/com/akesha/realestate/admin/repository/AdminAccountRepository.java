package com.akesha.realestate.admin.repository;

import com.akesha.realestate.admin.entity.AdminAccount;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminAccountRepository extends JpaRepository<AdminAccount, Long> {
    Optional<AdminAccount> findByUsernameAndActiveTrue(String username);
    boolean existsByUsername(String username);
}
