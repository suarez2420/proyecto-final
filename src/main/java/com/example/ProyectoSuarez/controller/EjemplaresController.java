package com.example.ProyectoSuarez.controller;

import com.example.ProyectoSuarez.model.Dto.EjemplaresDTO;
import com.example.ProyectoSuarez.service.EjemplaresService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/ejemplares")
public class EjemplaresController {

    @Autowired private EjemplaresService ejemplaresService;

    @GetMapping("/texto/{codt}")
    public ResponseEntity<List<EjemplaresDTO>> listarPorTexto(
            @PathVariable Integer codt,
            @RequestParam(required = false) Integer estado) {
        return ResponseEntity.ok(ejemplaresService.listarPorTexto(codt, estado));
    }

    @PostMapping("/texto/{codt}")
    public ResponseEntity<?> crear(@PathVariable Integer codt, @RequestBody Map<String, Object> body) {
        try {
            Integer codinv = (Integer) body.get("codinv");
            String perResp = (String) body.get("perResp");

            return ResponseEntity.status(HttpStatus.CREATED).body(ejemplaresService.crear(codt, codinv, perResp));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{codinvViejo}")
    public ResponseEntity<?> modificar(@PathVariable Integer codinvViejo, @RequestBody Map<String, Integer> body) {
        try {
            Integer codinvNuevo = body.get("codinvNuevo");
            return ResponseEntity.ok(ejemplaresService.modificar(codinvViejo, codinvNuevo));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{codinv}")
    public ResponseEntity<Void> darDeBaja(@PathVariable Integer codinv) {
        ejemplaresService.darDeBaja(codinv);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{codinv}/habilitar")
    public ResponseEntity<Void> habilitar(@PathVariable Integer codinv) {
        ejemplaresService.habilitar(codinv);
        return ResponseEntity.ok().build();
    }
    @GetMapping("/disponibles")
    public ResponseEntity<List<EjemplaresDTO>> listarDisponibles() {
        return ResponseEntity.ok(ejemplaresService.listarDisponibles());
    }
    // 👇 NUEVO ENDPOINT PARA BUSCAR UN EJEMPLAR POR SU ID
    @GetMapping("/{codinv}")
    public ResponseEntity<?> obtenerEjemplar(@PathVariable Integer codinv) {
        try {
            return ResponseEntity.ok(ejemplaresService.obtener(codinv));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}