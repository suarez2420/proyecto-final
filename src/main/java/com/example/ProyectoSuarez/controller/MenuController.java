
package com.example.ProyectoSuarez.controller;

import com.example.ProyectoSuarez.model.Dto.MenuDTO;
import com.example.ProyectoSuarez.model.Dto.ProcesosDTO;
import com.example.ProyectoSuarez.model.MenusModel;
import com.example.ProyectoSuarez.model.RolesModel;
import com.example.ProyectoSuarez.model.ProcesosModel;

import com.example.ProyectoSuarez.repository.RolesRepo;
import com.example.ProyectoSuarez.repository.MenusRepo;
import com.example.ProyectoSuarez.repository.ProcesosRepo;

import com.example.ProyectoSuarez.service.MenusService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/menu")
public class MenuController {

    @Autowired
    private RolesRepo rolesRepo;

    @Autowired
    private MenusRepo menusRepo;

    @Autowired
    private ProcesosRepo procesosRepo;

    @Autowired
    private MenusService menusService;

    // =========================================================
    // 1. OBTENER MENÚS POR ROL
    // =========================================================
    @GetMapping("/rol/{codR}")
    @Transactional(readOnly = true)
    public ResponseEntity<List<MenuDTO>> menusPorRol(
            @PathVariable Integer codR) {

        RolesModel rol = rolesRepo.findById(codR).orElse(null);

        if (rol == null) {
            return ResponseEntity.notFound().build();
        }

        List<MenuDTO> menus = rol.getMenus().stream()
                .filter(m -> m.getEstado() == 1)
                .map(m -> MenuDTO.builder()
                        .codM(m.getCodm())
                        .nombre(m.getNombre())
                        .estado(m.getEstado())
                        .procesos(
                                m.getProcesos().stream()
                                        .filter(p -> p.getEstado() == 1)
                                        .map(p -> ProcesosDTO.builder()
                                                .cod(p.getCod())
                                                .nombre(p.getNombre())
                                                .enlace(p.getEnlace())
                                                .estado(p.getEstado())
                                                .build())
                                        .collect(Collectors.toList())
                        )
                        .build())
                .collect(Collectors.toList());

        return ResponseEntity.ok(menus);
    }

    // =========================================================
    // 2. LISTAR, BUSCAR Y FILTRAR MENÚS
    // =========================================================
    @GetMapping
    public ResponseEntity<List<MenuDTO>> listar(
            @RequestParam(required = false) String nombre,
            @RequestParam(required = false) Integer estado,
            @RequestParam(defaultValue = "false") boolean todos) {

        Integer estadoFiltro = todos
                ? null
                : (estado == null ? 1 : estado);

        return ResponseEntity.ok(
                menusService.listar(nombre, estadoFiltro)
        );
    }

    // =========================================================
    // 3. REGISTRAR NUEVO MENÚ
    // =========================================================
    @PostMapping
    public ResponseEntity<MenuDTO> registrar(
            @RequestBody Map<String, String> body) {

        String nombre = body.get("nombre");

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(menusService.registrar(nombre));
    }

    // =========================================================
    // 4. MODIFICAR MENÚ
    // =========================================================
    @PutMapping("/{codm}")
    public ResponseEntity<MenuDTO> modificar(
            @PathVariable Integer codm,
            @RequestBody Map<String, String> body) {

        String nombre = body.get("nombre");

        return ResponseEntity.ok(
                menusService.modificar(codm, nombre)
        );
    }

    // =========================================================
    // 5. DAR DE BAJA MENÚ
    // =========================================================
    @DeleteMapping("/{codm}")
    public ResponseEntity<Map<String, String>> anular(
            @PathVariable Integer codm) {

        menusService.anular(codm);

        return ResponseEntity.ok(
                Map.of("message", "Menú dado de baja")
        );
    }

    // =========================================================
    // 6. HABILITAR MENÚ
    // =========================================================
    @PutMapping("/{codm}/habilitar")
    public ResponseEntity<Map<String, String>> habilitar(
            @PathVariable Integer codm) {

        menusService.habilitar(codm);

        return ResponseEntity.ok(
                Map.of("message", "Menú habilitado")
        );
    }

    // =========================================================
    // 7. ASIGNAR UN PROCESO A UN MENÚ
    // =========================================================
    @PostMapping("/{codm}/procesos/{codp}")
    @Transactional
    public ResponseEntity<?> asignarProceso(@PathVariable Integer codm, @PathVariable Integer codp) {
        MenusModel menu = menusRepo.findById(codm).orElseThrow();
        ProcesosModel proceso = procesosRepo.findById(codp).orElseThrow();
        if (!menu.getProcesos().contains(proceso)) {
            menu.getProcesos().add(proceso);
            menusRepo.save(menu);
        }
        return ResponseEntity.ok(Map.of("message", "Asignado"));
    }

    @DeleteMapping("/{codm}/procesos/{codp}")
    @Transactional
    public ResponseEntity<?> quitarProceso(@PathVariable Integer codm, @PathVariable Integer codp) {
        MenusModel menu = menusRepo.findById(codm).orElseThrow();
        ProcesosModel proceso = procesosRepo.findById(codp).orElseThrow();
        menu.getProcesos().remove(proceso);
        menusRepo.save(menu);
        return ResponseEntity.ok(Map.of("message", "Removido"));
    }
    // =========================================================
    // 9. LISTAR TODOS LOS PROCESOS
    // =========================================================
    @GetMapping("/procesos/todos")
    @Transactional(readOnly = true)
    public ResponseEntity<List<ProcesosDTO>> listarTodosLosProcesos() {
        List<ProcesosDTO> procesos = procesosRepo.findAll().stream()
                .map(p -> ProcesosDTO.builder()
                        .cod(p.getCod())
                        .nombre(p.getNombre())
                        .enlace(p.getEnlace())
                        .estado(p.getEstado())
                        .build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(procesos);
    }

    // 2. Traer los procesos de UN MENÚ específico (Para pintar los checkboxes marcados)
    @GetMapping("/{codm}/procesos")
    @Transactional(readOnly = true)
    public ResponseEntity<List<ProcesosDTO>> procesosDelMenu(@PathVariable Integer codm) {
        MenusModel menu = menusRepo.findById(codm).orElseThrow();
        List<ProcesosDTO> procesos = menu.getProcesos().stream()
                .filter(p -> p.getEstado() == 1)
                .map(p -> ProcesosDTO.builder()
                        .cod(p.getCod())
                        .nombre(p.getNombre())
                        .enlace(p.getEnlace())
                        .estado(p.getEstado())
                        .build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(procesos);
    }

}
