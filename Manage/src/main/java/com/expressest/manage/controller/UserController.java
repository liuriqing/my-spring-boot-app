package com.expressest.manage.controller;

import com.expressest.manage.entity.User;
import com.expressest.manage.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/users")
public class UserController {
    @Autowired
    private UserService userService;
    @PostMapping
    public ResponseEntity<Integer> createUser(@RequestBody User user) {
        try {
            userService.addUser(user);
            return ResponseEntity.ok(1);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(0);
        }
    }

    // 获取单个用户
    @GetMapping("/{username}")
    public ResponseEntity<User> findUserByuserName(@PathVariable String username) {
        User user = userService.findUserByuserName(username);
        return user != null
                ? ResponseEntity.ok(user)
                : ResponseEntity.notFound().build();
    }

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    // 更新用户
    @PutMapping("/{username}")  // 改为PUT方法
    public ResponseEntity<Integer> updateUser(
            @PathVariable String username,
            @RequestBody User user) {
        try {
            // 确保路径用户名和实体一致
            if (!username.equals(user.getUsername())) {
                return ResponseEntity.badRequest().body(0);
            }
            userService.updateUser(user);
            return ResponseEntity.ok(1);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(0);
        }
    }

    @DeleteMapping("/{username}")
    public ResponseEntity<Integer> deleteUser(@PathVariable String username) {
        try {

            userService.deleteUser(username);
            return ResponseEntity.ok(1);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(0);
        }
    }

   }

