package com.ivanfranchin.bitcoinapi.chat.service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;

import com.ivanfranchin.bitcoinapi.chat.model.ChatMessage;
import com.ivanfranchin.bitcoinapi.chat.repository.ChatMessageRepository;

@Service
public class ChatService {
  private final ChatMessageRepository repo;
  public ChatService(ChatMessageRepository repo) { this.repo = repo; }

  public ChatMessage save(String from, String to, String content) {
    ChatMessage m = new ChatMessage();
    m.setFromUser(from);
    m.setToUser(to);
    m.setContent(content);
    m.setTimestamp(Instant.now());
    return repo.save(m);
  }

  public List<ChatMessage> history(String u1, String u2) {
    List<ChatMessage> a = repo.findByFromUserAndToUserOrderByTimestampAsc(u1,u2);
    List<ChatMessage> b = repo.findByFromUserAndToUserOrderByTimestampAsc(u2,u1);
    List<ChatMessage> all = new ArrayList<>();
    all.addAll(a); all.addAll(b);
    all.sort(Comparator.comparing(ChatMessage::getTimestamp));
    return all;
  }
}