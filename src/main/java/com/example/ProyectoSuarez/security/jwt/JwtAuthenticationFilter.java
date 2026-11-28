
package com.example.ProyectoSuarez.security.jwt;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private UserDetailsService userDetailsService;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request)
            throws ServletException {

        String path = request.getServletPath();

        return request.getMethod().equalsIgnoreCase("OPTIONS")
                || path.startsWith("/auth/")
                || path.equals("/auth")
                || path.startsWith("/busqueda/")
                || path.equals("/busqueda")
                || path.startsWith("/fotos/")
                || path.equals("/fotos")
                || path.startsWith("/documentos/")
                || path.equals("/documentos");
    }

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);

        try {
            System.out.println("👉 [JWT FILTER] Validando token para la ruta: "
                    + request.getServletPath());

            if (jwtUtils.isTokenValid(token)) {

                System.out.println("✅ [JWT FILTER] El token es válido.");

                String username = jwtUtils.getUsernameFromToken(token);

                System.out.println("👉 [JWT FILTER] Usuario extraído: " + username);

                if (username != null &&
                        SecurityContextHolder.getContext().getAuthentication() == null) {

                    UserDetails userDetails =
                            userDetailsService.loadUserByUsername(username);

                    System.out.println("👉 [JWT FILTER] Roles del usuario: "
                            + userDetails.getAuthorities());

                    UsernamePasswordAuthenticationToken authToken =
                            new UsernamePasswordAuthenticationToken(
                                    userDetails,
                                    null,
                                    userDetails.getAuthorities()
                            );

                    authToken.setDetails(
                            new WebAuthenticationDetailsSource().buildDetails(request)
                    );

                    SecurityContextHolder.getContext().setAuthentication(authToken);

                    System.out.println("✅ [JWT FILTER] Usuario autenticado en el contexto.");

                }

            } else {
                System.out.println("❌ [JWT FILTER] El token NO es válido.");
            }

        } catch (Exception e) {

            System.out.println("❌ [JWT FILTER] ERROR validando token: "
                    + e.getMessage());

            e.printStackTrace();
        }

        filterChain.doFilter(request, response);
    }
}
