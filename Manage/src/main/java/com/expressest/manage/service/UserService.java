package com.expressest.manage.service;

import com.expressest.manage.entity.User;

import java.util.List;
import java.util.Optional;

public interface UserService {
    int addUser(User user);
    User findUserByuserName(String username);
    List<User> getAllUsers();
    int updateUser(User user);
    int deleteUser(String username);
}
