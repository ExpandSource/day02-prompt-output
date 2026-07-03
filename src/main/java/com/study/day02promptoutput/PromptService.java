package com.study.day02promptoutput;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
public class PromptService {

    private final ChatClient chatClient;

    public PromptService(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }


    public String summarize(String text, String audience) {
        String prompt = "다음 고객 문의를 " + audience + "가 읽기 좋게 3줄 이내로 요약하세요. "
                + "핵심 요구사항이 무엇인지 첫 줄에 쓰세요. 문의 내용: " + text;
        chatClient.prompt().user(prompt).call().content();
        return "";
    }
}
