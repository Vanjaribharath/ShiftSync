package com.shiftsync;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
@SpringBootApplication
@EnableAsync
public class ShiftSyncApplication {
    public static void main(String[] args) { SpringApplication.run(ShiftSyncApplication.class, args); }
}
