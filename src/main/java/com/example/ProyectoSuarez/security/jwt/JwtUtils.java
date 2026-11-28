package com.example.ProyectoSuarez.security.jwt;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class JwtUtils {

    @Value("${jwt.secret.key:tu_clave_secreta_super_segura_de_al_menos_32_caracteres_123456}")
    private String secretKey;

    @Value("${jwt.time.expiration:86400000}") // 1 día en milisegundos
    private String timeExpiration;

    private SecretKey getSignatureKey() {
        return Keys.hmacShaKeyFor(secretKey.getBytes(StandardCharsets.UTF_8));
    }

    public String generateToken(String username) {

        Date fechaActual = new Date(System.currentTimeMillis());

        return Jwts.builder()
                .subject(username)
                .claim("fecha", fechaActual)
                .signWith(getSignatureKey())
                .compact();
    }
    public boolean isTokenValid(String token) {
        try {
            Jwts.parser()
                    .verifyWith(getSignatureKey())
                    .build()
                    .parseSignedClaims(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public String getUsernameFromToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSignatureKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
        return claims.getSubject();
    }
}
