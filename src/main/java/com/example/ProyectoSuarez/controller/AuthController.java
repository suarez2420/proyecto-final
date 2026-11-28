package com.example.ProyectoSuarez.controller;

import com.example.ProyectoSuarez.repository.RolesRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.example.ProyectoSuarez.model.PersonasModel;
import com.example.ProyectoSuarez.model.UsuarioE;
import com.example.ProyectoSuarez.model.Dto.AuthResponseDTO;
import com.example.ProyectoSuarez.model.Dto.LoginRequestDTO;
import com.example.ProyectoSuarez.model.Dto.RegisterRequestDTO;
import com.example.ProyectoSuarez.repository.PersonasRepo;
import com.example.ProyectoSuarez.repository.UsuarioRepo;
import com.example.ProyectoSuarez.security.jwt.JwtUtils;

import jakarta.validation.Valid;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired private AuthenticationManager authenticationManager;
    @Autowired private UsuarioRepo usuarioRepo;
    @Autowired private PersonasRepo personasRepo;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtils jwtUtils;

    @Autowired
    private RolesRepo rolesRepo;
    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> login(
            @Valid @RequestBody LoginRequestDTO loginDTO) {

        try {
            Authentication authentication =
                    authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(
                                    loginDTO.getUsername(),
                                    loginDTO.getPassword()
                            )
                    );

            UsuarioE usuario = usuarioRepo
                    .findByUsername(authentication.getName())
                    .orElseThrow();

            PersonasModel persona = usuario.getPersona();

            String nombreCompleto = persona.getNombre()
                    + " " + (persona.getAp() != null ? persona.getAp() : "")
                    + " " + (persona.getAm() != null ? persona.getAm() : "");

            String token = jwtUtils.generateToken(authentication.getName());

            Locale localeEs = new Locale("es", "ES");
            String fechaRaw = new SimpleDateFormat(
                    "EEEE dd 'de' MMMM 'de' yyyy",
                    localeEs
            ).format(new Date());
            String fechaLiteral = fechaRaw.substring(0, 1).toUpperCase() + fechaRaw.substring(1);

            AuthResponseDTO response = AuthResponseDTO.builder()
                    .fecha(fechaLiteral)
                    .cedula(String.valueOf(persona.getCodper()))
                    .user(nombreCompleto.trim())
                    .token(token)
                    .username(authentication.getName())
                    .foto(persona.getFoto())
                    .message("Inicio de sesión exitoso.")
                    .status(true)
                    .build();

            return ResponseEntity.ok(response);

        } catch (BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }


    @PostMapping("/register")
    public ResponseEntity<AuthResponseDTO> register(
            @Valid @RequestBody RegisterRequestDTO registerDTO) {

        if (usuarioRepo.existsByUsername(registerDTO.getUsername())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        PersonasModel persona = personasRepo
                .findById(registerDTO.getCodper())
                .orElse(null);

        if (persona == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        UsuarioE nuevoUsuario = UsuarioE.builder()
                .username(registerDTO.getUsername())
                .password(passwordEncoder.encode(registerDTO.getPassword()))
                .estado(1)
                .persona(persona)
                .build();

        usuarioRepo.save(nuevoUsuario);

        String token = jwtUtils.generateToken(nuevoUsuario.getUsername());

        String nombreCompleto = persona.getNombre()
                + " " + (persona.getAp() != null ? persona.getAp() : "")
                + " " + (persona.getAm() != null ? persona.getAm() : "");

        Locale localeEs = new Locale("es", "ES");
        String fechaRaw = new SimpleDateFormat(
                "EEEE dd 'de' MMMM 'de' yyyy",
                localeEs
        ).format(new Date());
        String fechaLiteral = fechaRaw.substring(0, 1).toUpperCase() + fechaRaw.substring(1);
        AuthResponseDTO response = AuthResponseDTO.builder()
                .fecha(fechaLiteral)
                .cedula(String.valueOf(persona.getCodper()))
                .user(nombreCompleto.trim())
                .token(token)
                .username(nuevoUsuario.getUsername())
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    // ============================================================
    // ASIGNAR ACCESO (crear usuario+password)  — B-4.5
    // ============================================================
  /*  @PostMapping("/usuarios/asignar")
    public ResponseEntity<?> asignarAcceso(
            @Valid @RequestBody com.example.ProyectoSuarez.model.Dto.AsignarAccesoDTO dto) {

        if (!dto.getPassword().equals(dto.getRepetirPassword())) {
            return ResponseEntity.badRequest().body(
                    java.util.Map.of("message", "Los passwords no coinciden"));
        }
        if (usuarioRepo.existsByUsername(dto.getUsername())) {
            return ResponseEntity.badRequest().body(
                    java.util.Map.of("message", "El nombre de usuario ya existe"));
        }

        com.example.ProyectoSuarez.model.PersonasModel persona = personasRepo.findById(dto.getCodper()).orElse(null);
        if (persona == null) {
            return ResponseEntity.badRequest().body(
                    java.util.Map.of("message", "Persona no encontrada"));
        }

        com.example.ProyectoSuarez.model.UsuarioE nuevo = com.example.ProyectoSuarez.model.UsuarioE.builder()
                .username(dto.getUsername())
                .password(passwordEncoder.encode(dto.getPassword()))
                .estado(1)
                .persona(persona)
                .build();

        // 👇 LÓGICA NUEVA: Asignar rol automáticamente según TIPOPER
        try {
            int codRol;
            if (persona.getTipoper() == 'A') {
                codRol = 1; // 1 = Administrador
            } else {
                codRol = 5; // 5 = Cliente (o 3 = Invitado, según prefieras)
            }

            rolesRepo.findById(codRol).ifPresent(rol -> {
                nuevo.setRoles(java.util.List.of(rol));
            });
        } catch (Exception e) {
            System.out.println("Error al asignar rol: " + e.getMessage());
        }

        usuarioRepo.save(nuevo);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                java.util.Map.of(
                        "username", dto.getUsername(),
                        "codper", dto.getCodper(),
                        "message", "Acceso asignado correctamente y rol configurado"
                ));
    }*/

    // ============================================================
    // CAMBIAR PASSWORD — B-4.6
    // ============================================================
    @PutMapping("/usuarios/{login}/password")
    public ResponseEntity<?> cambiarPassword(
            @PathVariable String login,
            @Valid @RequestBody com.example.ProyectoSuarez.model.Dto.CambiarPasswordDTO dto) {

        if (!dto.getPassword().equals(dto.getRepetirPassword())) {
            return ResponseEntity.badRequest().body(
                    java.util.Map.of("message", "Los passwords no coinciden"));
        }

        UsuarioE usuario = usuarioRepo.findById(login).orElse(null);
        if (usuario == null) {
            return ResponseEntity.badRequest().body(
                    java.util.Map.of("message", "Usuario no encontrado"));
        }

        usuario.setPassword(passwordEncoder.encode(dto.getPassword()));
        usuarioRepo.save(usuario);

        return ResponseEntity.ok(java.util.Map.of(
                "message", "Password actualizado correctamente"));
    }

    // ============================================================
    // VERIFICAR SI PERSONA TIENE USUARIO
    // ============================================================
    @GetMapping("/usuarios/persona/{codper}")
    public ResponseEntity<?> usuarioPorPersona(@PathVariable Integer codper) {
        var usuario = usuarioRepo.findAll().stream()
                .filter(u -> u.getPersona() != null &&
                        u.getPersona().getCodper().equals(codper))
                .findFirst()
                .orElse(null);

        if (usuario == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(java.util.Map.of(
                "username", usuario.getUsername(),
                "estado", usuario.getEstado(),
                "codper", codper
        ));
    }
}