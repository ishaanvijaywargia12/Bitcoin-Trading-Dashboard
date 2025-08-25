package com.ivanfranchin.bitcoinapi.chat.privatechat;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PrivateChatService {

    private final PrivateChatMessageRepository repo;

    public PrivateChatService(PrivateChatMessageRepository repo) {
        this.repo = repo;
    }

    public PrivateChatMessage save(String from, String to, String content) {
        PrivateChatMessage m = new PrivateChatMessage();
        m.setSender(from);
        m.setRecipient(to);
        m.setContent(content);
        return repo.save(m);
    }

    public List<PrivateChatMessage> history(String user1, String user2) {
        return repo.findBySenderAndRecipientOrRecipientAndSenderOrderByTimestampAsc(
                user1, user2, user1, user2
        );
    }
}