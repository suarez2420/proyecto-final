package com.example.ProyectoSuarez.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.config.Customizer;
import com.example.ProyectoSuarez.security.jwt.JwtAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;

     @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        return http
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // Permitir iframe para PDF
                .headers(headers ->
                        headers.frameOptions(frame -> frame.disable()))

                .authorizeHttpRequests(auth -> auth

                        // 1. Permitir OPTIONS para CORS
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // 2. Rutas públicas
                        .requestMatchers("/auth/**").permitAll()
                        .requestMatchers("/fotos/**").permitAll()
                        .requestMatchers("/busqueda/**").permitAll()
                        .requestMatchers("/documentos/**").permitAll()

                        // 3. Consultas públicas del catálogo
                        .requestMatchers(
                                HttpMethod.GET,
                                "/areas", "/areas/**",
                                "/editoriales", "/editoriales/**",
                                "/tipos", "/tipos/**"
                        ).permitAll()

                        // 4. Consulta de roles del usuario autenticado
                        .requestMatchers("/roles/usuario/**").authenticated()

                        // 5. MENÚ: permitir consultar el menú según el rol
                        .requestMatchers(
                                HttpMethod.GET,
                                "/menu/rol/**"
                        ).authenticated()

                        // 6. MIS PRÉSTAMOS (Para la App de Ionic)
                        .requestMatchers(
                                HttpMethod.GET,
                                "/prestamos/mis-prestamos"
                        ).authenticated()

                        // 7. Rutas exclusivas de Administrador
                        .requestMatchers("/roles", "/roles/**")
                        .hasRole("Administrador")

                        .requestMatchers("/personas", "/personas/**")
                        .hasRole("Administrador")

                        .requestMatchers("/menu", "/menu/**")
                        .hasRole("Administrador")

                        .requestMatchers("/usuarios", "/usuarios/**")
                        .hasRole("Administrador")

                        .requestMatchers("/prestamos", "/prestamos/**").hasRole("Administrador")
                        .requestMatchers("/devoluciones", "/devoluciones/**").hasRole("Administrador")

                        // 8. Gestión de catálogos
                        .requestMatchers("/areas", "/areas/**")
                        .hasRole("Administrador")

                        .requestMatchers("/editoriales", "/editoriales/**")
                        .hasRole("Administrador")

                        .requestMatchers("/tipos", "/tipos/**")
                        .hasRole("Administrador")

                        .requestMatchers("/autores", "/autores/**")
                        .hasRole("Administrador")

                        .requestMatchers("/textos", "/textos/**")
                        .hasRole("Administrador")

                        // 9. Ejemplares
                        .requestMatchers(
                                HttpMethod.GET,
                                "/ejemplares", "/ejemplares/**"
                        ).authenticated()

                        .requestMatchers("/ejemplares", "/ejemplares/**")
                        .hasRole("Administrador")

                        // 10. Cualquier otra ruta requiere autenticación
                        .anyRequest().authenticated()
                )

                // Filtro JWT
                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                )

                .build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {

        return config.getAuthenticationManager();
    }
}