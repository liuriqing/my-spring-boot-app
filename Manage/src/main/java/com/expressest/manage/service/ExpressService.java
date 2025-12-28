package com.expressest.manage.service;

import com.expressest.manage.entity.Express;
import org.apache.ibatis.annotations.Param;

import java.sql.Timestamp;
import java.util.List;

public interface ExpressService {
    int addExpress(Express express);
    Express getExpressById(int id);
    List<Express> getAllExpress();
    int updateExpress(Express express);
    int deleteExpress(int id);
    Express getExpressByCode(String code);
    boolean updateExpressStatus(@Param("expressId") int expressId, @Param("status") int status);
    boolean updateExpressStatusAndOuttime( @Param("expressId") int expressId,
                                           @Param("status") int status,
                                           @Param("outtime") Timestamp outtime);
}
