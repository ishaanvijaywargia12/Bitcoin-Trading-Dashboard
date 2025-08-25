package com.ivanfranchin.bitcoinapi.chat.controller;

import com.ivanfranchin.bitcoinapi.chat.global.GlobalChatMessage;
import com.ivanfranchin.bitcoinapi.chat.global.GlobalChatService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat/history")
public class ChatRestController {

  private final GlobalChatService globalChatService;

  public ChatRestController(GlobalChatService globalChatService) {
    this.globalChatService = globalChatService;
  }

  public record GlobalOut(Long id, String sender, String content, String timestamp) {}

  @GetMapping("/global2")
  public List<GlobalOut> history() {
    return globalChatService.lastMessages(100).stream()
        .map(m -> new GlobalOut(m.getId(), m.getSender(), m.getContent(), m.getCreatedAt().toString()))
        .toList();
  }
}