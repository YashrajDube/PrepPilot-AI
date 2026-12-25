package com.preppilot.workspace;
import org.springframework.data.jpa.repository.JpaRepository;import java.util.List;import java.util.Optional;
public interface WorkspaceRepository extends JpaRepository<WorkspaceItem,Long>{
 List<WorkspaceItem> findByUserIdAndModuleOrderByCreatedAtDesc(Long userId,String module);
 Optional<WorkspaceItem> findByIdAndUserId(Long id,Long userId);
 long countByUserIdAndStatus(Long userId,String status);
}
