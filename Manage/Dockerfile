# 使用官方OpenJDK镜像作为基础镜像
FROM openjdk:17-jdk-slim

# 设置工作目录
WORKDIR /app

# 将本地的jar包复制到容器中
COPY target/Manage-0.0.1-SNAPSHOT.jar app.jar

# 暴露Spring Boot默认端口（如果你的项目用了其他端口，改成对应的）
EXPOSE 8080

# 启动命令
ENTRYPOINT ["java", "-jar", "app.jar"]