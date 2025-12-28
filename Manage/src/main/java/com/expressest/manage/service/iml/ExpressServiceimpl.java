package com.expressest.manage.service.iml;

import com.expressest.manage.entity.Express;
import com.expressest.manage.repository.ExpressRepository;
import com.expressest.manage.service.ExpressService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.util.List;

@Service
public class ExpressServiceimpl implements ExpressService {
    @Autowired
    private ExpressRepository expressRepository;

    @Override
    public int addExpress(Express express) {

        // 生成随机取件码
        express.generateRandomCode();
        return expressRepository.addExpress(express);
    }

    @Override
    public int deleteExpress(int id) {
        return expressRepository.deleteExpress(id);
    }

    @Override
    public List<Express> getAllExpress() {
        return expressRepository.getAllExpress();
    }

    @Override
    public Express getExpressById(int id) {
        return expressRepository.getExpressById(id);
    }

    @Override
    public int updateExpress(Express express) {
        return expressRepository.updateExpress(express);
    }

    @Override
    public Express getExpressByCode(String code) {
        return expressRepository.getExpressByCode(code);
    }

    @Override
    public boolean updateExpressStatus(int expressId, int status) {
        int rows = expressRepository.updateExpressStatus(expressId, status);
        return rows > 0;
    }

    @Override
    public boolean updateExpressStatusAndOuttime(int expressId, int status, Timestamp outtime) {
        int rows = expressRepository.updateExpressStatusAndOuttime(expressId, status, outtime);
        return rows > 0;
    }
}
