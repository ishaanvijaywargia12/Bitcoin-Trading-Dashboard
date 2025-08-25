package com.ivanfranchin.bitcoinapi.chat.global;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class GlobalChatService {

  private final GlobalChatMessageRepository repo;

  public GlobalChatService(GlobalChatMessageRepository repo) {
    this.repo = repo;
  }

  public GlobalChatMessage save(String sender, String content) {
    var m = new GlobalChatMessage();
    m.setSender(sender);
    m.setContent(content);
    return repo.save(m);
  }

  /** last N messages oldest→newest (nice for UI) */
  public List<GlobalChatMessage> lastMessages(int limit) {
    var desc = repo.findAllByOrderByCreatedAtDesc(PageRequest.of(0, limit, Sort.by("createdAt").descending()));
    // flip to ascending for display
    java.util.Collections.reverse(desc);
    return desc;
  }
}