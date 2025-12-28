package com.expressest.manage.controller;

import com.expressest.manage.config.FileUploadConfig;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class FileUploadController {
    @Value("${file.uploadDIR}")  // 修复：添加缺少的 }
    private String uploadDIR;

    @PostMapping("/upload")
    public ResponseEntity<String> uploadFile(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return new ResponseEntity<>("请选择要上传的文件", HttpStatus.BAD_REQUEST);
        }

        try {
            // 创建上传目录（如果不存在）
            File uploadDirectory = new File(uploadDIR);
            if (!uploadDirectory.exists()) {
                if (!uploadDirectory.mkdirs()) {
                    return new ResponseEntity<>("无法创建上传目录", HttpStatus.INTERNAL_SERVER_ERROR);
                }
            }

            // 生成唯一的文件名以避免冲突
            String originalFilename = file.getOriginalFilename();
            assert originalFilename != null;
            String fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
            String uniqueFileName = UUID.randomUUID() + fileExtension;
            File dest = new File(uploadDirectory, uniqueFileName);

            // 保存文件到指定目录
            file.transferTo(dest);

            // 返回可直接访问的URL路径
            String fileUrl = FileUploadConfig.getHandler() + uniqueFileName;
            return new ResponseEntity<>(fileUrl, HttpStatus.OK);
        } catch (IOException e) {
            e.printStackTrace();
            return new ResponseEntity<>("文件上传失败: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}