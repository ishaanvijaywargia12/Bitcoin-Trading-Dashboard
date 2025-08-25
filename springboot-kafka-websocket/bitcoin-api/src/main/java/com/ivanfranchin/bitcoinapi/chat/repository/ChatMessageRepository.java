package com.ivanfranchin.bitcoinapi.chat.repository;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ivanfranchin.bitcoinapi.chat.model.ChatMessage;

public interface ChatMessageRepository extends JpaRepository<ChatMessage,Long> {
  List<ChatMessage> findByFromUserAndToUserOrderByTimestampAsc(String from, String to);
  List<ChatMessage> findByToUserAndFromUserOrderByTimestampAsc(String to, String from);
}