package com.ivanfranchin.bitcoinapi.websocket;

import com.ivanfranchin.bitcoinapi.chat.global.GlobalChatMessage;
import com.ivanfranchin.bitcoinapi.chat.global.GlobalChatService;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.time.format.DateTimeFormatter;

@Controller
public class ChatController {

  private final SimpMessagingTemplate template;
  private final GlobalChatService globalChatService;

  public ChatController(SimpMessagingTemplate template, GlobalChatService globalChatService) {
    this.template = template;
    this.globalChatService = globalChatService;
  }

  public record GlobalInbound(String content) {}
  public record GlobalOut(Long id, String sender, String content, String timestamp) {}

  @MessageMapping("/chat.global") // client publishes to /app/chat.global
  public void onGlobal(GlobalInbound inbound, Principal principal) {
    String sender = (principal != null && principal.getName() != null)
        ? principal.getName() : "anonymous";

    GlobalChatMessage saved = globalChatService.save(sender, inbound.content());
    GlobalOut out = new GlobalOut(
        saved.getId(),
        saved.getSender(),
        saved.getContent(),
        saved.getCreatedAt().toString()
    );
    template.convertAndSend("/topic/global", out); // everyone gets it
  }
}