package com.preppilot.dashboard;
import com.preppilot.workspace.*;import com.preppilot.user.UserRepository;
import org.springframework.web.bind.annotation.*;import java.security.Principal;import java.util.*;
@RestController @RequestMapping("/api/dashboard")
public class DashboardController {
 private final WorkspaceRepository repo;private final UserRepository users;
 public DashboardController(WorkspaceRepository r,UserRepository u){repo=r;users=u;}
 @GetMapping("/summary") public Map<String,Object> summary(Principal p){
  Long id=users.findByEmail(p.getName()).orElseThrow().getId();var all=repo.findAll().stream().filter(x->x.getUserId().equals(id)).toList();
  long completed=all.stream().filter(x->"COMPLETED".equalsIgnoreCase(x.getStatus())).count();
  double avg=all.stream().filter(x->x.getScore()!=null).mapToDouble(WorkspaceItem::getScore).average().orElse(0);
  return Map.of("totalActivities",all.size(),"completed",completed,"pending",Math.max(0,all.size()-completed),"averageScore",Math.round(avg*10.0)/10.0,
   "dsaCount",all.stream().filter(x->"dsa".equals(x.getModule())).count(),"tasks",all.stream().filter(x->"planner".equals(x.getModule())).limit(5).toList());
 }
}
