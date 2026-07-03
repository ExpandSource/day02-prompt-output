package com.study.day02promptoutput;

import com.study.day02promptoutput.dto.InquiryResult;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
public class ClassifyService {

    // 프롬프트가 같은 템플릿을 쓸 수 있게. 상수로 설정
    private static final String CLASSIFY_TEMPLATE = """
        다음 고객 문의를 분류하세요.

        - category: 배송, 환불, 상품, 계정, 기타 중 하나
        - priority: HIGH, MEDIUM, LOW 중 하나
        - reason: 그렇게 분류한 이유 한 문장

        문의 내용: {text}
        """;

    private final ChatClient chatClient;

    public ClassifyService(ChatClient.Builder builder) {
        this.chatClient = builder
                .build();
    }

    public String classify(String text) {
        return chatClient.prompt()
                .user(u -> u.text(CLASSIFY_TEMPLATE)
                        .param("text", text)
                ).call()
                .content();
    }

    public String classifyJson(String text) {
        return chatClient.prompt()
                .user(u -> u.text(
                        """
                        다음 고객 문의를 분류해서
                        category, priority, reason
                        세가지 필드를 가진 JSON으로 답하시오
                        
                        고객 문의 : {text}
                        """
                    ).param("text", text)
                ).call().content();

    }


    public InquiryResult classifyObject(String text) {
        return chatClient.prompt()
                .user(u -> u.text(CLASSIFY_TEMPLATE)
                        .param("text", text))
                        .call()
                .entity(InquiryResult.class);
    }
}






