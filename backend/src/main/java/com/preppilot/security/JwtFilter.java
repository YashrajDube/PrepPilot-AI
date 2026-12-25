package com.preppilot.security;
import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.preppilot.user.UserRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
@Component
public class JwtFilter extends OncePerRequestFilter {
 private final JwtService jwt; private final UserRepository users;
 public JwtFilter(JwtService j,UserRepository u){jwt=j;users=u;}
 @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain)throws ServletException,IOException{
  String h=req.getHeader("Authorization");
  if(h!=null&&h.startsWith("Bearer ")){try{
   String email=jwt.subject(h.substring(7)); var user=users.findByEmail(email).orElse(null);
   if(user!=null){var auth=new UsernamePasswordAuthenticationToken(email,null,List.of(new SimpleGrantedAuthority("ROLE_"+user.getRole().name())));
    SecurityContextHolder.getContext().setAuthentication(auth);
  System.out.println("JWT authentication successful");}
    else {
    System.err.println("JWT user not found in database");
}
  }catch(Exception e){
    System.err.println("JWT authentication failed: "
        + e.getClass().getSimpleName()
        + " - " + e.getMessage());
}}
  chain.doFilter(req,res);
 }
}
