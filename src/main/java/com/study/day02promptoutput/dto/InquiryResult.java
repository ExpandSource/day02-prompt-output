package com.study.day02promptoutput.dto;

// 응답받고 싶은 자바 객체를 선언
public record InquiryResult(String category,
                            String priority,
                            String reason) {
}
