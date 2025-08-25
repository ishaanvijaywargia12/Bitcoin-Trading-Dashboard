package com.ivanfranchin.bitcoinapi.chat.privatechat;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PrivateChatMessageRepository extends JpaRepository<PrivateChatMessage, Long> {
    List<PrivateChatMessage> findBySenderAndRecipientOrRecipientAndSenderOrderByTimestampAsc(
            String sender1, String recipient1, String sender2, String recipient2);
}