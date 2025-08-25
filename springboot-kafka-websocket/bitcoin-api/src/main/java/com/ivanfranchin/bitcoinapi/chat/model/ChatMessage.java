package com.ivanfranchin.bitcoinapi.chat.model;

import java.time.Instant;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "chat_messages")
public class ChatMessage {
  @Id @GeneratedValue
  private Long id;

  private String fromUser;
  public String getFromUser() {
    return fromUser;
}
  public void setFromUser(String fromUser) {
    this.fromUser = fromUser;
  }
  public String getToUser() {
    return toUser;
  }
  public void setToUser(String toUser) {
    this.toUser = toUser;
  }
  public String getContent() {
    return content;
  }
  public void setContent(String content) {
    this.content = content;
  }
  public Instant getTimestamp() {
    return timestamp;
  }
  public void setTimestamp(Instant timestamp) {
    this.timestamp = timestamp;
  }
  private String toUser;
  private String content;
  private Instant timestamp;

}