package com.expressest.manage.repository;

import com.expressest.manage.entity.User;

import org.apache.ibatis.annotations.*;
;
import java.util.List;



@Mapper
public interface UserRepository  {
    @Insert("insert into user (username, password, phone, avatar) values (#{username}, #{password}, #{phone}, #{avatar})")
    int addUser(User user);
    @Select("select * from user where username=#{username}")
    User findUserByuserName(String username);
    @Select("select * from user")
    List<User> getAllUsers();
    @Update("update user set username=#{username}, password=#{password}, phone=#{phone}, avatar=#{avatar} where username=#{username}")
    int updateUser(User user);
    @Delete("delete from user where username=#{username}")
    int deleteUser(String username);


}
