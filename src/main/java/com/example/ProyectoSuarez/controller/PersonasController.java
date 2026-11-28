package com.example.ProyectoSuarez.controller;

import org.springframework.web.multipart.MultipartFile;
import com.example.ProyectoSuarez.service.FileStorageService;
import com.example.ProyectoSuarez.model.Dto.PersonaDTO;
import com.example.ProyectoSuarez.model.Dto.PersonaRequestDTO;
import com.example.ProyectoSuarez.service.PersonasService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/personas")
public class PersonasController {

    @Autowired
    private PersonasService personasService;

    @Autowired                                          // 👈 NUEVO
    private FileStorageService fileStorageService;

    @GetMapping
    public ResponseEntity<List<PersonaDTO>> listar(
            @RequestParam(required = false) String filtro,
            @RequestParam(required = false) Integer estado,
            @RequestParam(required = false) Character tipoper) {
        return ResponseEntity.ok(personasService.listar(filtro, estado, tipoper));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PersonaDTO> obtener(@PathVariable Integer id) {
        return ResponseEntity.ok(personasService.obtener(id));
    }

    @PostMapping
    public ResponseEntity<PersonaDTO> crear(@Valid @RequestBody PersonaRequestDTO dto) {
        PersonaDTO creada = personasService.crear(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(creada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PersonaDTO> modificar(
            @PathVariable Integer id,
            @Valid @RequestBody PersonaRequestDTO dto) {
        return ResponseEntity.ok(personasService.modificar(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> darDeBaja(@PathVariable Integer id) {
        personasService.darDeBaja(id);
        return ResponseEntity.ok(Map.of("message", "Persona dada de baja"));
    }

    @PutMapping("/{id}/habilitar")
    public ResponseEntity<Map<String, String>> habilitar(@PathVariable Integer id) {
        personasService.habilitar(id);
        return ResponseEntity.ok(Map.of("message", "Persona habilitada"));
    }
    @PostMapping("/{id}/foto")
    public ResponseEntity<?> subirFoto(
            @PathVariable Integer id,
            @RequestParam("archivo") MultipartFile archivo) {
        try {
            String nombreArchivo = fileStorageService.guardar(archivo, id);   // 👈 pasa el id
            personasService.actualizarFoto(id, nombreArchivo);
            return ResponseEntity.ok(Map.of(
                    "message", "Foto actualizada",
                    "foto", nombreArchivo
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage()));
        }
    }
    @GetMapping("/con-ci")
    public ResponseEntity<List<PersonaDTO>> listarConCi() {
        return ResponseEntity.ok(personasService.listarConCi());
    }

}