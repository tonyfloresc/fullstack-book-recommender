package com.capstone.book.configuration;

import com.capstone.book.jwt.JwtAuthFilter;
import com.capstone.book.service.CustomUserDetailsService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityCustomizer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * Central Spring Security configuration.
 * Enables method-level security and sets up stateless JWT-based authentication.
 */
@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final CustomUserDetailsService userDetailsService;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter, CustomUserDetailsService userDetailsService) {
        this.jwtAuthFilter = jwtAuthFilter;
        this.userDetailsService = userDetailsService;
    }

    /**
     * Excludes certain static/resource paths from the security filter chain entirely.
     * Useful for files served directly (e.g., uploaded assets).
     */
    @Bean
    public WebSecurityCustomizer webSecurityCustomizer() {
        return (web) -> web.ignoring().requestMatchers(
                "/uploads/**"
        );
    }

    /**
     * Defines the HTTP security rules:
     * - CSRF disabled for stateless APIs
     * - CORS enabled (handled by CorsConfig)
     * - Stateless sessions for JWT
     * - Public endpoints (auth, docs, some APIs)
     * - All other requests require authentication
     * - Registers DAO auth provider and JWT filter
     */
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http.csrf(csrf -> csrf.disable());    // Not needed for stateless REST APIs
        http.cors(cors -> {});                // Use global CORS settings

        http.sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS)); // No HTTP session

        http.authorizeHttpRequests(auth -> auth
                .requestMatchers(
                        "/api/auth/**",        // Auth endpoints (login/register)
                        "/api/books/**",       // Publicly accessible book APIs
                        "/api/libraries/**",   // Publicly accessible library APIs
                        "/uploads/**",         // Public static files
                        "/v3/api-docs/**",     // OpenAPI spec (required by Swagger UI)
                        "/swagger-ui.html",    // Swagger UI entrypoint
                        "/swagger-ui/**"       // Swagger UI assets
                ).permitAll()
                .anyRequest().authenticated()  // Everything else requires auth
        );

        // Use DAO provider with our CustomUserDetailsService + BCrypt
        http.authenticationProvider(daoAuthenticationProvider());

        // Ensure JWT filter runs before username/password auth
        http.addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /**
     * Authentication provider backed by the application's user details service.
     * Uses BCrypt for password hashing/verification.
     */
    @Bean
    public DaoAuthenticationProvider daoAuthenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    /**
     * Password encoder used across the authentication flow.
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * Exposes AuthenticationManager to be used where needed (e.g., auth controllers).
     */
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }
}
