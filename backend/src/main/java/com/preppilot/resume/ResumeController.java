package com.preppilot.resume;
import org.apache.pdfbox.Loader;import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.web.bind.annotation.*;import org.springframework.web.multipart.MultipartFile;import java.util.*;
@RestController @RequestMapping("/api/resume")
public class ResumeController {
 @PostMapping("/analyze") public Map<String,Object> analyze(@RequestParam("file") MultipartFile file)throws Exception{
  if(file.isEmpty()||!file.getOriginalFilename().toLowerCase().endsWith(".pdf"))throw new IllegalArgumentException("Upload a PDF resume");
  if(file.getSize()>8*1024*1024)throw new IllegalArgumentException("Maximum file size is 8MB");
  try(var doc=Loader.loadPDF(file.getBytes())){
   String text=new PDFTextStripper().getText(doc);String lower=text.toLowerCase();
   List<String> skills=List.of("java","python","sql","mysql","spring boot","react","javascript","html","css","git","rest api","machine learning").stream().filter(s->lower.contains(s)).toList();
   int score=Math.min(95,35+skills.size()*5+(text.length()>1200?10:0));
   List<String> suggestions=new ArrayList<>();if(!lower.contains("projects"))suggestions.add("Add a clearly labelled Projects section.");if(!lower.contains("github"))suggestions.add("Add GitHub links for relevant projects.");if(!lower.contains("intern"))suggestions.add("Describe internships or practical experience if applicable.");if(text.length()<1000)suggestions.add("Add measurable details and more relevant technical content.");
   return Map.of("score",score,"skills",skills,"suggestions",suggestions,"extractedCharacters",text.length(),"message","This is a rule-based first-pass review, not a guaranteed ATS score.");
  }
 }
}
