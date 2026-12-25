
package com.preppilot.admin;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.preppilot.user.Role;
import com.preppilot.user.User;
import com.preppilot.user.UserRepository;
import com.preppilot.workspace.WorkspaceItem;
import com.preppilot.workspace.WorkspaceRepository;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository users;
    private final WorkspaceRepository workspace;

    public AdminController(
            UserRepository users,
            WorkspaceRepository workspace) {
        this.users = users;
        this.workspace = workspace;
    }

    // Admin dashboard statistics
    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {

        List<User> allUsers = users.findAll();
        List<WorkspaceItem> allItems = workspace.findAll();

        List<User> students = allUsers.stream()
                .filter(u -> u.getRole() == Role.STUDENT)
                .toList();

        long activeStudents = students.stream()
                .filter(u -> allItems.stream()
                        .anyMatch(item -> item.getUserId()
                                .equals(u.getId())))
                .count();

        long completed = allItems.stream()
                .filter(item -> "COMPLETED".equalsIgnoreCase(
                        item.getStatus()))
                .count();

        long dsa = allItems.stream()
                .filter(item -> "dsa".equals(item.getModule()))
                .count();

        long aptitude = allItems.stream()
                .filter(item -> "aptitude".equals(item.getModule()))
                .count();

        long interviews = allItems.stream()
                .filter(item -> "interviews".equals(item.getModule()))
                .count();

        long companies = allItems.stream()
                .filter(item -> "companies".equals(item.getModule()))
                .count();

        Map<String, Object> result = new HashMap<>();

        result.put("totalStudents", students.size());
        result.put("activeStudents", activeStudents);
        result.put("totalActivities", allItems.size());
        result.put("completedActivities", completed);
        result.put("dsaSubmissions", dsa);
        result.put("mockTests", aptitude);
        result.put("interviews", interviews);
        result.put("companyProfiles", companies);

        return result;
    }

    // List all registered students without exposing passwords
    @GetMapping("/students")
    public List<Map<String, Object>> students() {

        List<User> allUsers = users.findAll();

        List<WorkspaceItem> allItems = workspace.findAll();

        return allUsers.stream()
                .filter(u -> u.getRole() == Role.STUDENT)
                .map(u -> {

                    long total = allItems.stream()
                            .filter(item -> item.getUserId()
                                    .equals(u.getId()))
                            .count();

                    long solved = allItems.stream()
                            .filter(item -> item.getUserId()
                                    .equals(u.getId()))
                            .filter(item -> "COMPLETED"
                                    .equalsIgnoreCase(item.getStatus()))
                            .count();

                    Map<String, Object> student = new HashMap<>();

                    student.put("id", u.getId());
                    student.put("name", u.getName());
                    student.put("email", u.getEmail());
                    student.put("role", u.getRole());
                    student.put("totalActivities", total);
                    student.put("completedActivities", solved);

                    return student;
                })
                .toList();
    }
}
