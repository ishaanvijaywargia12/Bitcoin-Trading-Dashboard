// src/main/java/com/ivanfranchin/bitcoinapi/chat/ChatHistoryController.java
package com.ivanfranchin.bitcoinapi.chat;

import com.ivanfranchin.bitcoinapi.chat.global.GlobalChatMessage;
import com.ivanfranchin.bitcoinapi.chat.global.GlobalChatService;
import com.ivanfranchin.bitcoinapi.chat.privatechat.PrivateChatMessage;
import com.ivanfranchin.bitcoinapi.chat.privatechat.PrivateChatService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat/history")
public class ChatHistoryController {

  private final PrivateChatService privateChatService;
  private final GlobalChatService globalChatService;

  public ChatHistoryController(PrivateChatService privateChatService,
                               GlobalChatService globalChatService) {
    this.privateChatService = privateChatService;
    this.globalChatService = globalChatService;
  }

  @GetMapping("/private")
  public List<PrivateChatMessage> privateHistory(@RequestParam String user1,
                                                 @RequestParam String user2) {
    return privateChatService.history(user1, user2);
  }

  @GetMapping("/global")
  public List<GlobalDto> globalHistory() {
    return globalChatService.lastMessages(100)
        .stream()
        .map(GlobalDto::from)
        .toList();
  }

  public record GlobalDto(Long id, String sender, String content, java.time.Instant timestamp) {
    static GlobalDto from(GlobalChatMessage m) {
      return new GlobalDto(m.getId(), m.getSender(), m.getContent(), m.getCreatedAt());
    }
  }
}