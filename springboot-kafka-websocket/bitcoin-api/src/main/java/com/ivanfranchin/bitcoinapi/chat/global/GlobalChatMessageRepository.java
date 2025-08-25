package com.ivanfranchin.bitcoinapi.chat.global;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GlobalChatMessageRepository extends JpaRepository<GlobalChatMessage, Long> {
  List<GlobalChatMessage> findAllByOrderByCreatedAtAsc();
  List<GlobalChatMessage> findAllByOrderByCreatedAtDesc(Pageable pageable);
}