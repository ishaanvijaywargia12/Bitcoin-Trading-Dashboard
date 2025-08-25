// src/main/java/com/ivanfranchin/bitcoinapi/chat/global/GlobalChatController.java
package com.ivanfranchin.bitcoinapi.chat.global;

import com.ivanfranchin.bitcoinapi.security.entity.User;
import com.ivanfranchin.bitcoinapi.security.repository.UserRepository;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.time.Instant;
import java.util.Optional;

@Controller
public class GlobalChatController {

  private final GlobalChatService service;
  private final SimpMessagingTemplate broker;
  private final UserRepository users;

  public GlobalChatController(GlobalChatService service,
                              SimpMessagingTemplate broker,
                              UserRepository users) {
    this.service = service;
    this.broker = broker;
    this.users = users;
  }

  // Client publishes to: /app/chat.global
  @MessageMapping("/chat.global2")
  public void onGlobal(@Payload InboundDto inbound, Principal principal) {
    // principal.getName() is probably the email; map it to username
    String senderUsername = Optional.ofNullable(principal)
        .map(Principal::getName)                // likely email
        .flatMap(users::findByEmail)            // Optional<User>
        .map(User::getUsername)                 // username to display
        .orElseGet(() -> inbound.sender != null ? inbound.sender : "anonymous");

    var saved = service.save(senderUsername, inbound.content);
    broker.convertAndSend("/topic/global", GlobalMsgDto.from(saved));
  }

  // DTOs
  public record InboundDto(String content, String sender) {}

  public record GlobalMsgDto(Long id, String sender, String content, Instant timestamp) {
    static GlobalMsgDto from(GlobalChatMessage m) {
      // Use your entity's actual timestamp getter
      return new GlobalMsgDto(m.getId(), m.getSender(), m.getContent(), m.getCreatedAt());
    }
  }
}