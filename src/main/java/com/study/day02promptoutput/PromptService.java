package com.study.day02promptoutput;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class PromptService {

    private final ChatClient chatClient;

    public PromptService(ChatClient.Builder builder) {
        // 모든 클라이언트 요청에 기본 적용되는 시스템 프롬프트
        this.chatClient = builder.defaultSystem("""
                    당신은 온라인 쇼핑몰 고객센터의 AI 어시스턴트입니다.
                    항상 정중한 한국어로 답변하고, 확실하지 않은 내용은 추측하지 않습니다.
                    """)
                .build();
    }


    public String summarize(String text, String audience) {

//        String prompt = """
//                다음 고객 문의를 {audience}가 읽기 좋게 3줄 이내로 요약하세요.
//                핵심 요구사항이 무엇인지 첫 줄에 쓰세요.
//
//                문의 내용: {text}
//                """;

        // Spring AI에서 내부적으로 일어나는 일.
        // PromptTemplate promptTemplate = new PromptTemplate(prompt);
        // promptTemplate.render(Map.of("audience", audience, "text", text));
        // ChatClient에서 람다식으로 변경
        return chatClient.prompt().user(
                u -> u.text("""
                다음 고객 문의를 {audience}가 읽기 좋게 3줄 이내로 요약하세요.
                핵심 요구사항이 무엇인지 첫 줄에 쓰세요.                
                문의 내용: {text}
                """)
                        .param("audience", audience)
                        .param("text", text))
                .call()
                .content();
    }
}
