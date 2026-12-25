package com.preppilot.service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class ResumeAnalyzerService {

    private final GeminiService geminiService;
    private final ObjectMapper mapper = new ObjectMapper();

    public ResumeAnalyzerService(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    public Map<String, Object> analyze(MultipartFile file, String jobDescription) {
        final String resumeText;
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            resumeText = new PDFTextStripper().getText(document);
        } catch (IOException ex) {
            throw new IllegalArgumentException("Could not read this PDF. Please upload a valid, text-based PDF.");
        }

        if (resumeText == null || resumeText.trim().length() < 80) {
            throw new IllegalArgumentException("The PDF contains too little readable text. Scanned/image-only PDFs are not supported yet.");
        }

        String jd = (jobDescription == null || jobDescription.isBlank())
                ? "Not provided" : jobDescription.trim();

        String prompt = """
            You are a careful resume reviewer helping a student prepare for software engineering placements.
            Review only evidence present in the resume. Never invent experience, skills, education, metrics or achievements.
            Do not claim this is a real ATS score. Give an indicative content-quality score from 0 to 100.

            RESUME TEXT:
            %s

            TARGET JOB DESCRIPTION:
            %s

            Return ONLY valid JSON with this exact schema:
            {
              "score": 0,
              "summary": "Concise, balanced summary",
              "skills": ["Skill actually present"],
              "strengths": ["Evidence-based strength"],
              "weaknesses": ["Specific gap or unclear area"],
              "suggestions": ["Actionable improvement"],
              "jobMatch": "Explain match based on evidence; say no JD supplied if absent"
            }

            Scoring guidance: relevance and clarity 25, skills evidence 20, projects/experience impact 20,
            structure/readability 15, education/certifications relevance 10, role keyword alignment 10.
            If a category cannot be assessed, do not assume it is present. Keep each list concise.
            """.formatted(resumeText, jd);

        String aiText = geminiService.generateResponse(prompt);
        try {
            int start = aiText.indexOf('{');
            int end = aiText.lastIndexOf('}');
            if (start < 0 || end <= start) {
                throw new IllegalArgumentException("Gemini did not return a JSON analysis.");
            }
            JsonNode root = mapper.readTree(aiText.substring(start, end + 1));
            Map<String, Object> result = new LinkedHashMap<>();
            int score = root.path("score").asInt(-1);
            if (score < 0 || score > 100) {
                throw new IllegalArgumentException("Gemini returned an invalid resume score.");
            }
            result.put("score", score);
            result.put("summary", root.path("summary").asText(""));
            result.put("skills", strings(root.path("skills")));
            result.put("strengths", strings(root.path("strengths")));
            result.put("weaknesses", strings(root.path("weaknesses")));
            result.put("suggestions", strings(root.path("suggestions")));
            result.put("jobMatch", root.path("jobMatch").asText(""));
            result.put("disclaimer", "This is AI-generated guidance, not a verified ATS result or hiring prediction. Review all suggestions before editing your resume.");
            return result;
        } catch (Exception ex) {
            throw new IllegalStateException("Could not parse Gemini's resume analysis. Please try again. " + ex.getMessage());
        }
    }

    private List<String> strings(JsonNode node) {
        List<String> values = new ArrayList<>();
        if (node != null && node.isArray()) {
            node.forEach(item -> {
                if (item.isTextual() && !item.asText().isBlank()) values.add(item.asText());
            });
        }
        return values;
    }
}
