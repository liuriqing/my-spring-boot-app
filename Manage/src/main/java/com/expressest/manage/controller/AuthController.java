package com.expressest.manage.controller;

import com.expressest.manage.entity.User;
import com.expressest.manage.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AuthController {
    @Autowired
    private UserService userService;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        // 验证输入参数
        if (username == null || username.isEmpty() ||
                password == null || password.isEmpty()) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "用户名和密码不能为空");
            return ResponseEntity.badRequest().body(response);
        }

        try {
            User user = userService.findUserByuserName(username);

            // 使用直接null检查代替Optional
            if (user != null && user.getPassword().equals(password)) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "登录成功");
                return ResponseEntity.ok(response);
            } else {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "用户名或密码错误");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "服务器错误: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/user-login")
    public ResponseEntity<Map<String, Object>> userLogin(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        // 验证输入参数
        if (username == null || username.isEmpty() ||
                password == null || password.isEmpty()) {
            return buildResponse(false, "用户名和密码不能为空", HttpStatus.BAD_REQUEST);
        }

        try {
            User user = userService.findUserByuserName(username);

            if (user != null && user.getPassword().equals(password)) {
                // 构建用户信息响应（不包含密码）
                Map<String, Object> userInfo = new HashMap<>();
                userInfo.put("username", user.getUsername());
                userInfo.put("phone", user.getPhone());

                return buildResponse(true, "登录成功", HttpStatus.OK, userInfo);
            } else {
                return buildResponse(false, "用户名或密码错误", HttpStatus.UNAUTHORIZED);
            }
        } catch (Exception e) {
            return buildResponse(false, "服务器错误: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // 辅助方法：构建统一格式的响应
    private ResponseEntity<Map<String, Object>> buildResponse(boolean success, String message, HttpStatus status) {
        return buildResponse(success, message, status, null);
    }

    private ResponseEntity<Map<String, Object>> buildResponse(boolean success, String message, HttpStatus status, Object data) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", success);
        response.put("message", message);
        if (data != null) {
            response.put("user", data);
        }
        return ResponseEntity.status(status).body(response);
    }
}
