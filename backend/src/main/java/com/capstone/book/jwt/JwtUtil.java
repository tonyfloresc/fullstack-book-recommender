package com.capstone.book.jwt;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Map;
import lombok.extern.log4j.Log4j2;

/**
 * Utility component for creating and validating JWT tokens.
 * Uses HMAC-SHA256 and a symmetric secret key.
 */
@Component
@Log4j2
public class JwtUtil {

    @Value("${app.jwt.secret}")
    private String secret;           // Raw secret configured in application properties

    @Value("${app.jwt.expiration-ms}")
    private long expirationMs;       // Token lifetime in milliseconds

    private SecretKey key;           // Derived signing key

    /**
     * Initializes the signing key after properties are injected.
     * Converts the raw secret into a SecretKey compatible with JJWT.
     */
    @PostConstruct
    public void init() {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    /**
     * Generates a JWT containing only the subject (username).
     *
     * @param username principal identifier
     * @return signed compact JWT string
     */
    public String generateToken(String username) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);

        return Jwts.builder()
                .subject(username)            // Set JWT subject
                .issuedAt(now)                // iat claim
                .expiration(expiry)           // exp claim
                .signWith(key, Jwts.SIG.HS256) // Sign with HS256
                .compact();
    }

    /**
     * Generates a JWT with additional custom claims (role and user id).
     *
     * @param username principal identifier
     * @param role     user role to include as a claim
     * @param id       user id to include as a claim
     * @return signed compact JWT string
     */
    public String generateToken(String username, String role, Long id) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);

        return Jwts.builder()
                .subject(username)
                .claims(Map.of("role", role, "id", id)) // Add custom claims
                .issuedAt(now)
                .expiration(expiry)
                .signWith(key, Jwts.SIG.HS256)
                .compact();
    }

    /**
     * Extracts the subject (username) from a signed JWT.
     *
     * @param token compact JWT string
     * @return username stored in the subject
     */
    public String extractUsername(String token) {
        return Jwts.parser()
                .verifyWith(key)     // Verify signature with the same key
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }

    /**
     * Validates the token signature and structure.
     * Does not check for custom claims beyond standard parsing.
     *
     * @param token compact JWT string
     * @return true if token is well-formed, signed, and not expired; false otherwise
     */
    public boolean isTokenValid(String token) {
        try {
            Jwts.parser().verifyWith(key).build().parseSignedClaims(token);
            return true;
        } catch (Exception e) {
            log.warn("Invalid JWT token: {}", e.getMessage()); // Avoid logging the full token
            return false;
        }
    }
}
