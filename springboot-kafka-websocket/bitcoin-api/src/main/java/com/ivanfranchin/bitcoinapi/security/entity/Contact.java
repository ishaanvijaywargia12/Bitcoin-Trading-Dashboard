package com.ivanfranchin.bitcoinapi.security.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "contacts", uniqueConstraints =
  @UniqueConstraint(columnNames = {"owner_id","target_id"})
)
public class Contact {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(optional=false) @JoinColumn(name = "owner_id")
  private User owner;

  @ManyToOne(optional=false) @JoinColumn(name = "target_id")
  private User target;

  private Instant createdAt = Instant.now();

  public Contact() { }
  public Contact(User owner, User target) { this.owner = owner; this.target = target; }

  public Long getId() { return id; }
  public User getOwner() { return owner; }
  public User getTarget() { return target; }
  public Instant getCreatedAt() { return createdAt; }
}