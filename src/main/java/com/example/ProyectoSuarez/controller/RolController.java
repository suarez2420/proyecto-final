package com.example.ProyectoSuarez.controller;

import com.example.ProyectoSuarez.model.Dto.RolDTO;
import com.example.ProyectoSuarez.model.Dto.RolRequestDTO;
import com.example.ProyectoSuarez.model.Dto.RolResponseDTO;
import com.example.ProyectoSuarez.model.UsuarioE;
import com.example.ProyectoSuarez.model.RolesModel;
import com.example.ProyectoSuarez.repository.UsuarioRepo;
import com.example.ProyectoSuarez.service.RolesService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.web.bind.annotation.CrossOrigin; // 👈 IMPORTANTE
import org.springframework.web.bind.annotation.RequestMethod;
@RestController
@RequestMapping("/roles")
//@CrossOrigin(origins = "http://localhost:4200", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS})

public class RolController {

    @Autowired
    private RolesService rolesService;

    @Autowired
    private UsuarioRepo usuarioRepo;

    // =========================================================
    // LISTAR, BUSCAR Y FILTRAR ROLES
    // =========================================================
    @GetMapping
    public ResponseEntity<List<RolResponseDTO>> listar(
            @RequestParam(required = false) String nombre,
            @RequestParam(required = false) Integer estado,
            @RequestParam(defaultValue = "false") boolean todos
    ) {

        // Por defecto mostrar roles activos.
        // Cuando todos=true, mostrar activos y dados de baja.
        Integer estadoFiltro;

        if (todos) {
            estadoFiltro = null;
        } else {
            estadoFiltro = estado == null ? 1 : estado;
        }

        return ResponseEntity.ok(
                rolesService.listar(nombre, estadoFiltro)
        );
    }

    // =========================================================
    // REGISTRAR NUEVO ROL
    // =========================================================
    @PostMapping
    public ResponseEntity<RolResponseDTO> registrar(
            @Valid @RequestBody RolRequestDTO dto
    ) {

        RolResponseDTO rol = rolesService.registrar(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(rol);
    }

    // =========================================================
    // MODIFICAR ROL
    // =========================================================
    @PutMapping("/{codr}")
    public ResponseEntity<RolResponseDTO> modificar(
            @PathVariable Integer codr,
            @Valid @RequestBody RolRequestDTO dto
    ) {

        return ResponseEntity.ok(
                rolesService.modificar(codr, dto)
        );
    }

    // =========================================================
    // ELIMINAR LÓGICAMENTE UN ROL
    // =========================================================
    @DeleteMapping("/{codr}")
    public ResponseEntity<Map<String, String>> anular(
            @PathVariable Integer codr
    ) {

        rolesService.anular(codr);

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Rol dado de baja correctamente"
                )
        );
    }

    // =========================================================
    // HABILITAR UN ROL
    // =========================================================
    @PutMapping("/{codr}/habilitar")
    public ResponseEntity<Map<String, String>> habilitar(
            @PathVariable Integer codr
    ) {

        rolesService.habilitar(codr);

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Rol habilitado correctamente"
                )
        );
    }

    // =========================================================
    // CONSULTAR ROLES DE UN USUARIO
    // CONSERVAMOS TU FUNCIONALIDAD ANTERIOR
    // =========================================================
    @GetMapping("/usuario/{login}")
    @Transactional(readOnly = true)
    public ResponseEntity<List<RolDTO>> rolesDeUsuario(
            @PathVariable String login
    ) {

        UsuarioE usuario = usuarioRepo.findById(login)
                .orElse(null);

        if (usuario == null) {
            return ResponseEntity.notFound().build();
        }

        List<RolesModel> rolesUsuario = usuario.getRoles();

        if (rolesUsuario == null) {
            rolesUsuario = List.of();
        }

        List<RolDTO> roles = rolesUsuario.stream()
                .filter(r -> Integer.valueOf(1).equals(r.getEstado()))
                .map(r -> RolDTO.builder()
                        .codr(r.getCodr())
                        .nombre(r.getNombre())
                        .estado(r.getEstado())
                        .build())
                .collect(Collectors.toList());

        return ResponseEntity.ok(roles);
    }
}