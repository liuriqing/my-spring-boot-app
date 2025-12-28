package com.expressest.manage.service.iml;

import com.expressest.manage.entity.User;
import com.expressest.manage.repository.UserRepository;
import com.expressest.manage.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;


@Service
public class UserServiceimpl implements UserService {
    @Autowired
    private UserRepository userRepository;

    public UserServiceimpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public int addUser(User user) {
        return userRepository.addUser(user);
    }

    @Override
    public int deleteUser(String username) {
        return userRepository.deleteUser(username);
    }

    @Override
    public List<User> getAllUsers() {
        return userRepository.getAllUsers();
    }

    @Override
    public User findUserByuserName(String username) {
        return userRepository.findUserByuserName(username);
    }

    @Override
    public int updateUser(User user) {
        return userRepository.updateUser(user);
    }



}
