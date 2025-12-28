package com.expressest.manage.repository;

import com.expressest.manage.entity.Express;

import org.apache.ibatis.annotations.*;

import java.sql.Timestamp;
import java.util.List;

@Mapper
public interface ExpressRepository {
    @Insert("insert into express_e (id,number,username,userphone,company,code,intime,outtime,status,sysphone) " +
            "values (#{id}, #{number}, #{username}, #{userphone}, #{company}, #{code}, #{intime}, #{outtime}, #{status}, #{sysphone})")
    @Options(useGeneratedKeys = true, keyProperty = "id", keyColumn = "id")
    int addExpress(Express express);
    @Select("select * from express_e where id=#{id}")
    Express getExpressById(int id);
    @Select("select * from express_e")
    List<Express> getAllExpress();
    @Update("update express_e set number=#{number}, username=#{username}, userphone=#{userphone}, " +
            "company=#{company}, code=#{code}, intime=#{intime}, " +
            "outtime=#{outtime, jdbcType=TIMESTAMP}, " +  // 处理空值
            "status=#{status}, sysphone=#{sysphone} " +
            "where id=#{id}")
    int updateExpress(Express express);
    @Delete("delete from express_e where id=#{id}")
    int deleteExpress(int id);
    @Select("SELECT * FROM express_e WHERE code = #{code}")
    Express getExpressByCode(String code);

    @Update("UPDATE express_e SET status = #{status} WHERE id = #{expressId}")
    int updateExpressStatus(
            @Param("expressId") int expressId,
            @Param("status") int status
    );
    @Update( "UPDATE express_e SET status = #{status}, outtime = #{outtime} WHERE id = #{expressId}")
    int updateExpressStatusAndOuttime(
            @Param("expressId") int expressId,
            @Param("status") int status,
            @Param("outtime") Timestamp outtime);

}
