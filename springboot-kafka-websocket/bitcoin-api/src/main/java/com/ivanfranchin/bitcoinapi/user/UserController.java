package com.ivanfranchin.bitcoinapi.user;

import org.springframework.web.bind.annotation.*;

import com.ivanfranchin.bitcoinapi.security.entity.User;
import com.ivanfranchin.bitcoinapi.security.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

  private final UserRepository users;

  @GetMapping("/search")
  public List<Map<String,Object>> search(@RequestParam("q") String q, Principal me) {
    return users.findTop10ByEmailContainingIgnoreCase(q).stream()
      .filter(u -> !u.getEmail().equalsIgnoreCase(me.getName()))
      .map(u -> Map.<String,Object>of("id", u.getId(), "username", u.getUsername(), "email", u.getEmail()))
      .toList();
  }

  public record UserDto(Long id, String username, String email) {
    public static UserDto from(User u) {
      return new UserDto(u.getId(), u.getUsername(), u.getEmail());
    }
  }
}