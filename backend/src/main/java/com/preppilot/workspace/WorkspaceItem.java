package com.preppilot.workspace;
import jakarta.persistence.*;import java.time.LocalDateTime;
@Entity @Table(name="workspace_items")
public class WorkspaceItem {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(name="user_id",nullable=false) private Long userId;
 @Column(nullable=false,length=50) private String module;
 @Column(nullable=false,length=220) private String title;
 @Column(columnDefinition="TEXT") private String description;
 private String status;private String difficulty;private Double score;
 @Column(columnDefinition="json") private String payload;
 @Column(name="created_at") private LocalDateTime createdAt=LocalDateTime.now();
 @Column(name="updated_at") private LocalDateTime updatedAt=LocalDateTime.now();
 public Long getId(){return id;} public Long getUserId(){return userId;}public void setUserId(Long v){userId=v;}
 public String getModule(){return module;}public void setModule(String v){module=v;}
 public String getTitle(){return title;}public void setTitle(String v){title=v;}
 public String getDescription(){return description;}public void setDescription(String v){description=v;}
 public String getStatus(){return status;}public void setStatus(String v){status=v;}
 public String getDifficulty(){return difficulty;}public void setDifficulty(String v){difficulty=v;}
 public Double getScore(){return score;}public void setScore(Double v){score=v;}
 public String getPayload(){return payload;}public void setPayload(String v){payload=v;}
 public LocalDateTime getCreatedAt(){return createdAt;}
}
