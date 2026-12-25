
package com.preppilot.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.preppilot.service.GeminiService;

@RestController
@RequestMapping("/api/ai")
public class GeminiController {

    private final GeminiService geminiService;

    public GeminiController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    @PostMapping("/generate")
    public ResponseEntity<Map<String, String>> generate(
            @RequestBody Map<String, String> request) {

        String prompt = request.get("prompt");

        if (prompt == null || prompt.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Prompt cannot be empty"));
        }

        String response = geminiService.generateResponse(prompt);

        return ResponseEntity.ok(
                Map.of("reply", response)
        );
    }
    @PostMapping("/evaluate")
public ResponseEntity<Map<String, String>> evaluate(
        @RequestBody Map<String, String> request) {

    String prompt = request.get("prompt");

    if (prompt == null || prompt.isBlank()) {
        return ResponseEntity.badRequest()
                .body(Map.of("error", "Evaluation prompt cannot be empty"));
    }

    String response = geminiService.generateResponse(prompt);

    return ResponseEntity.ok(
            Map.of("reply", response)
    );
}
}
