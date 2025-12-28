package com.expressest.manage.controller;

import com.expressest.manage.entity.Express;
import com.expressest.manage.service.ExpressService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.sql.Timestamp;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/express")
public class ExpressController {
    @Autowired
    private ExpressService expressService;
    @PostMapping
    public ResponseEntity<Integer> createExpress(@RequestBody Express express) {
        try {
            expressService.addExpress(express);
            return ResponseEntity.ok(1);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(0);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Express> getExpressById(@PathVariable int id) {
        // 调用服务层方法获取快递信息
        Express express = expressService.getExpressById(id);
        if (express != null) {
            // 若快递信息不为空，返回包含快递信息的 200 OK 响应
            return ResponseEntity.ok(express);
        } else {
            // 若快递信息为空，返回 404 Not Found 响应
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping
    public ResponseEntity<List<Express>> getAllExpress() {
        return ResponseEntity.ok(expressService.getAllExpress());
    }

   @PutMapping
    public ResponseEntity<Integer> updateExpress(@RequestBody Express express) {
       System.out.println("更新快递数据: " + express); // 添加日志
        try {
            expressService.updateExpress(express);
            return ResponseEntity.ok(1);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(0);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Integer> deleteExpress(@PathVariable int id) {
        try {
            expressService.deleteExpress(id);
            return ResponseEntity.ok(1);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(0);
        }
    }
    // 新增的快递查询接口（根据取件码）
    @GetMapping("/byCode/{code}")
    public ResponseEntity<Map<String, Object>> getExpressByCodeForUser(
            @PathVariable String code) {

        try {
            Express express = expressService.getExpressByCode(code);

            if (express == null) {
                return ResponseEntity.ok(Collections.singletonMap("success", false));
            }

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("express", express);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "查询失败: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    // 新增的快递状态更新接口
    @PatchMapping("/{id}/status")
    public ResponseEntity<Integer> updateExpressStatus(
            @PathVariable int id,
            @RequestParam int status
    ) {
        try {
            expressService.updateExpressStatus(id, status);
            return ResponseEntity.ok(1);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(0);
        }
    }

    // 修改确认取件方法
    @PostMapping("/pickup")
    public ResponseEntity<Map<String, Object>> confirmPickup(
            @RequestBody Map<String, Object> request) {

        System.out.println("取件请求: " + request);
        Integer expressId = null;
        try {
            expressId = (Integer) request.get("expressId");
        } catch (ClassCastException e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "快递ID格式无效");
            return ResponseEntity.badRequest().body(errorResponse);
        }

        if (expressId == null) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "快递ID不能为空");
            return ResponseEntity.badRequest().body(errorResponse);
        }

        try {
            // 获取当前时间作为出库时间
            java.sql.Timestamp outtime = new Timestamp(System.currentTimeMillis());

            // 更新状态为1（已取件）并设置出库时间
            boolean result = expressService.updateExpressStatusAndOuttime(expressId, 1, outtime);

            Map<String, Object> response = new HashMap<>();
            response.put("success", result);
            response.put("outtime", outtime); // 返回出库时间给前端
            if (!result) {
                response.put("message", "取件操作失败，快递可能已被取走");
            }
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "操作失败: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
