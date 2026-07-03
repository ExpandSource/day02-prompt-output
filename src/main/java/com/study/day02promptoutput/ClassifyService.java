package com.study.day02promptoutput;

import com.study.day02promptoutput.dto.InquiryResult;
import com.study.day02promptoutput.dto.MovieResponse;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.converter.ListOutputConverter;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.convert.support.DefaultConversionService;
import org.springframework.stereotype.Service;

import java.util.List;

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


    // 여러개 객체 목록으로 담아 만들기
    public List<MovieResponse> recommendMovies(String mood) {
        return chatClient.prompt()
                .user(u -> u.text(
                        "{mood}한 기분일 때 볼만한 영화 3편 추천해줘"
                ).param("mood", mood)
                ).call()
                .entity(new ParameterizedTypeReference<List<MovieResponse>>() {
                });
        // ParameterizedTypeReference <- 타입을 가지고 있는 컨버터
    }

    // 단순한 문자열의 리스트를 담기.
    public List<String> packingList(String destination, int days) {
        return chatClient.prompt()
                .user(u -> u.text(
                        "{destination}으로 {days} 일 여행갈 때 추천할 준비물 목록 만들어줘."
                ).param("destination", destination)
                                .param("days", days)
                ).call()
                .entity(new ListOutputConverter(new DefaultConversionService()));
        // new ListOutputConverter(new DefaultConversionService())<- 쉼표 기준으로 목록 응답 컨버팅

    }

}






