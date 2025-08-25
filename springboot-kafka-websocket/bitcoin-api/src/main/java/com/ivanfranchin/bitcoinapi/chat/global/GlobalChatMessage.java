package com.ivanfranchin.bitcoinapi.chat.global;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.Instant;

@Entity
@Table(name = "global_messages")
public class GlobalChatMessage {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false)
  private String sender;

  @Column(nullable = false, length = 2000)
  private String content;

  @CreationTimestamp
  @Column(nullable = false, updatable = false)
  private Instant createdAt;

  // getters/setters
  public Long getId() { return id; }
  public String getSender() { return sender; }
  public void setSender(String sender) { this.sender = sender; }
  public String getContent() { return content; }
  public void setContent(String content) { this.content = content; }
  public Instant getCreatedAt() { return createdAt; }
}