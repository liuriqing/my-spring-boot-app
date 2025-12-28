package com.expressest.manage.config;

import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class FileUploadConfig implements WebMvcConfigurer {
    @Getter
    private static String handler;
    @Getter
    private static String uploadDIR;

    @Value("${file.handler}")
    private void setHandler(String hand) {
        handler = hand;
    }

    @Value("${file.uploadDIR}")
    private void setUploadDir(String uploadDir) {
        uploadDIR = uploadDir;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler(handler + "**").addResourceLocations("file:" + uploadDIR + "/");
    }
}