package com.preppilot.ai;
import org.springframework.beans.factory.annotation.Value;import org.springframework.http.*;import org.springframework.web.bind.annotation.*;import org.springframework.web.client.RestClient;import java.util.*;
@RestController @RequestMapping("/api/ai")
public class AiController {
 @Value("${app.gemini.api-key:}") private String key;@Value("${app.gemini.model}") private String model;@Value("${app.gemini.url}") private String base;
 public record ChatRequest(String message,String context){}
 @PostMapping("/chat") public Map<String,Object> chat(@RequestBody ChatRequest req){
  if(key==null||key.isBlank())return Map.of("reply","Gemini API key is not configured. Set GEMINI_API_KEY in the backend terminal and restart Spring Boot.");
  String prompt="You are PrepPilot AI, a helpful placement preparation mentor. Explain clearly with examples. Context: "+(req.context()==null?"":req.context())+" Student: "+req.message();
  Map body=Map.of("contents",List.of(Map.of("parts",List.of(Map.of("text",prompt)))));
  try{
   Map result=RestClient.create().post().uri(base+model+":generateContent?key="+key).contentType(MediaType.APPLICATION_JSON).body(body).retrieve().body(Map.class);
   var candidates=(List<Map>)result.get("candidates");var content=(Map)candidates.get(0).get("content");var parts=(List<Map>)content.get("parts");
   return Map.of("reply",parts.get(0).get("text"));
  }catch(Exception e){return Map.of("reply","AI request failed. Verify your Gemini key and configured model. Details: "+e.getMessage());}
 }
}
