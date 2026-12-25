package com.preppilot.workspace;
import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.preppilot.user.UserRepository;
@RestController @RequestMapping("/api/workspace")
public class WorkspaceController {
 private final WorkspaceRepository repo;private final UserRepository users;
 private static final Set<String> MODULES=Set.of("dsa","aptitude","technical","interviews","companies","planner","resources","community","notifications","assessments","career","admin-content");
 public WorkspaceController(WorkspaceRepository r,UserRepository u){repo=r;users=u;}
 private Long uid(Principal p){return users.findByEmail(p.getName()).orElseThrow().getId();}
 @GetMapping("/{module}") public List<WorkspaceItem> list(@PathVariable String module,Principal p){check(module);return repo.findByUserIdAndModuleOrderByCreatedAtDesc(uid(p),module);}
 @PostMapping("/{module}") public WorkspaceItem create(@PathVariable String module,@RequestBody WorkspaceItem item,Principal p){check(module);item.setUserId(uid(p));item.setModule(module);if(item.getStatus()==null)item.setStatus("NOT_STARTED");return repo.save(item);}
 @PutMapping("/{module}/{id}") public WorkspaceItem update(@PathVariable String module,@PathVariable Long id,@RequestBody WorkspaceItem data,Principal p){
  check(module);var item=repo.findByIdAndUserId(id,uid(p)).orElseThrow();item.setTitle(data.getTitle());item.setDescription(data.getDescription());item.setStatus(data.getStatus());item.setDifficulty(data.getDifficulty());item.setScore(data.getScore());item.setPayload(data.getPayload());return repo.save(item);
 }
 @DeleteMapping("/{module}/{id}") public Map<String,String> delete(@PathVariable String module,@PathVariable Long id,Principal p){check(module);var item=repo.findByIdAndUserId(id,uid(p)).orElseThrow();repo.delete(item);return Map.of("message","Deleted");}
 private void check(String m){if(!MODULES.contains(m))throw new IllegalArgumentException("Unknown module");}
}
