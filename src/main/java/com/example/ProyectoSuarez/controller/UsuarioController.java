package com.example.ProyectoSuarez.controller;

import com.example.ProyectoSuarez.model.RolesModel;
import com.example.ProyectoSuarez.model.UsuarioE;
import com.example.ProyectoSuarez.model.PersonasModel;
import com.example.ProyectoSuarez.model.Dto.UsuarioDTO;
import com.example.ProyectoSuarez.model.Dto.RolDTO;
import com.example.ProyectoSuarez.model.Dto.AsignarAccesoDTO;
import com.example.ProyectoSuarez.repository.UsuarioRepo;
import com.example.ProyectoSuarez.repository.RolesRepo;
import com.example.ProyectoSuarez.repository.PersonasRepo;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/usuarios")
public class UsuarioController {

    @Autowired private UsuarioRepo usuarioRepo;
    @Autowired private RolesRepo rolesRepo;
    @Autowired private PersonasRepo personasRepo;
    @Autowired private PasswordEncoder passwordEncoder;

    @Autowired
    private com.example.ProyectoSuarez.service.UsuarioService usuarioService;

    // 1. Listar todos los usuarios activos
    @GetMapping("/activos")
    @Transactional(readOnly = true)
    public ResponseEntity<List<UsuarioDTO>> listarUsuariosActivos() {
        List<UsuarioDTO> usuarios = usuarioRepo.findAll().stream()
                .filter(u -> u.getEstado() == 1)
                .map(u -> UsuarioDTO.builder()
                        .login(u.getUsername())
                        .nombreCompleto(u.getPersona() != null ?
                                u.getPersona().getNombre() + " " + u.getPersona().getAp() :
                                u.getUsername())
                        .estado(u.getEstado())
                        .build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(usuarios);
    }

    // 2. Obtener roles asignados a un usuario
    @GetMapping("/{login}/roles")
    @Transactional(readOnly = true)
    public ResponseEntity<List<RolDTO>> rolesDeUsuario(@PathVariable String login) {
        UsuarioE usuario = usuarioRepo.findById(login).orElseThrow();
        List<RolDTO> roles = usuario.getRoles().stream()
                .filter(r -> r.getEstado() == 1)
                .map(r -> RolDTO.builder()
                        .codr(r.getCodr())
                        .nombre(r.getNombre())
                        .estado(r.getEstado())
                        .build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(roles);
    }

    // 3. Asignar Rol a Usuario
    @PostMapping("/{login}/roles/{codr}")
    @Transactional
    public ResponseEntity<?> asignarRol(@PathVariable String login, @PathVariable Integer codr) {
        UsuarioE usuario = usuarioRepo.findById(login).orElseThrow();
        RolesModel rol = rolesRepo.findById(codr).orElseThrow();
        if (!usuario.getRoles().contains(rol)) {
            usuario.getRoles().add(rol);
            usuarioRepo.save(usuario);
        }
        return ResponseEntity.ok(Map.of("message", "Rol asignado"));
    }

    // 4. Quitar Rol a Usuario
    @DeleteMapping("/{login}/roles/{codr}")
    @Transactional
    public ResponseEntity<?> quitarRol(@PathVariable String login, @PathVariable Integer codr) {
        UsuarioE usuario = usuarioRepo.findById(login).orElseThrow();
        RolesModel rol = rolesRepo.findById(codr).orElseThrow();
        usuario.getRoles().remove(rol);
        usuarioRepo.save(usuario);
        return ResponseEntity.ok(Map.of("message", "Rol removido"));
    }

    // =========================================================
    // ASIGNAR ACCESO (Crear usuario y contraseña) - ¡AHORA AQUÍ!
    // =========================================================
    @PostMapping("/asignar")
    public ResponseEntity<?> asignarAcceso(@Valid @RequestBody AsignarAccesoDTO dto) {
        if (!dto.getPassword().equals(dto.getRepetirPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Los passwords no coinciden"));
        }
        if (usuarioRepo.existsByUsername(dto.getUsername())) {
            return ResponseEntity.badRequest().body(Map.of("message", "El nombre de usuario ya existe"));
        }

        PersonasModel persona = personasRepo.findById(dto.getCodper()).orElse(null);
        if (persona == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Persona no encontrada"));
        }

        UsuarioE nuevo = UsuarioE.builder()
                .username(dto.getUsername())
                .password(passwordEncoder.encode(dto.getPassword()))
                .estado(1)
                .persona(persona)
                .build();

        // Asignar rol automáticamente según TIPOPER
        try {
            int codRol = (persona.getTipoper() == 'A') ? 1 : 5; // 1=Admin, 5=Cliente
            rolesRepo.findById(codRol).ifPresent(rol -> {
                nuevo.setRoles(List.of(rol));
            });
        } catch (Exception e) {
            System.out.println("Error al asignar rol: " + e.getMessage());
        }

        usuarioRepo.save(nuevo);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "username", dto.getUsername(),
                        "codper", dto.getCodper(),
                        "message", "Acceso asignado correctamente y rol configurado"
                ));
    }

    // =========================================================
    // CAMBIAR PASSWORD
    // =========================================================
    @PutMapping("/cambiar-password")
    public ResponseEntity<?> cambiarPassword(@Valid @RequestBody com.example.ProyectoSuarez.model.Dto.CambiarPasswordDTO dto) {
        try {
            if (dto.getLogin() == null || dto.getLogin().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "El login del usuario no puede estar vacío."));
            }
            usuarioService.modificarPassword(dto);
            return ResponseEntity.ok(Map.of("message", "Contraseña actualizada correctamente"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}