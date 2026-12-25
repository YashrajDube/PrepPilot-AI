
package com.preppilot.service;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class GeminiService {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    private final RestClient restClient = RestClient.create();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public String generateResponse(String prompt) {

        Map<String, Object> requestBody = Map.of(
    "contents", List.of(
        Map.of(
            "parts", List.of(
                Map.of("text", prompt)
            )
        )
    ),
    "generationConfig", Map.of(
        "responseMimeType", "application/json",
        "temperature", 0.2,
        "maxOutputTokens", 8192
    )
);

        int maxAttempts = 3;

        for (int attempt = 1; attempt <= maxAttempts; attempt++) {

            try {
                String response = restClient.post()
                    .uri(apiUrl)
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);

                JsonNode json = objectMapper.readTree(response);

                JsonNode textNode = json.path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text");

                if (textNode.isMissingNode() || textNode.isNull()) {
                    throw new RuntimeException(
                        "Gemini returned no text response."
                    );
                }

                return textNode.asText();

            } catch (RestClientResponseException e) {

                int status = e.getStatusCode().value();

                if ((status == 503 || status == 429)
                        && attempt < maxAttempts) {

                    System.out.println(
                        "Gemini temporarily unavailable. Retry "
                        + attempt + " of " + (maxAttempts - 1)
                    );

                    try {
                        Thread.sleep(1000L * (1L << (attempt - 1)));
                    } catch (InterruptedException interrupted) {
                        Thread.currentThread().interrupt();
                        throw new RuntimeException(
                            "Gemini retry interrupted.", interrupted
                        );
                    }

                    continue;
                }

                throw new RuntimeException(
                    "Gemini API error (HTTP " + status + "): "
                    + e.getResponseBodyAsString()
                );

            } catch (Exception e) {

                throw new RuntimeException(
                    "Failed to communicate with Gemini: "
                    + e.getMessage(), e
                );
            }
        }

        throw new RuntimeException(
            "Gemini is temporarily unavailable. Please try again later."
        );
    }
}
