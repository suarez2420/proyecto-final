
package com.example.ProyectoSuarez.controller;

import com.example.ProyectoSuarez.model.Dto.TextosDTO;
import com.example.ProyectoSuarez.service.TextosService;
import com.example.ProyectoSuarez.service.FileStorageService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/textos")
public class TextosController {

    @Autowired
    private TextosService textosService;

    @Autowired
    private FileStorageService fileStorageService;


    // =========================================
    // LISTAR
    // =========================================

    @GetMapping
    public ResponseEntity<List<TextosDTO>> listar(

            @RequestParam(required = false) String filtro,

            @RequestParam(required = false) Integer estado,

            @RequestParam(required = false) Integer code,

            @RequestParam(required = false) Integer coda,

            @RequestParam(required = false) Integer coditipo) {

        return ResponseEntity.ok(
                textosService.listar(
                        filtro,
                        estado,
                        code,
                        coda,
                        coditipo
                )
        );
    }


    // =========================================
    // CREAR
    // =========================================

    @PostMapping
    public ResponseEntity<TextosDTO> crear(
            @RequestBody TextosDTO dto) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(textosService.crear(dto));
    }


    // =========================================
    // MODIFICAR
    // =========================================

    @PutMapping("/{id}")
    public ResponseEntity<TextosDTO> modificar(
            @PathVariable Integer id,
            @RequestBody TextosDTO dto) {

        return ResponseEntity.ok(
                textosService.modificar(id, dto)
        );
    }


    // =========================================
    // DAR DE BAJA
    // =========================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> darDeBaja(
            @PathVariable Integer id) {

        textosService.darDeBaja(id);

        return ResponseEntity.noContent().build();
    }


    // =========================================
    // HABILITAR
    // =========================================

    @PutMapping("/{id}/habilitar")
    public ResponseEntity<Void> habilitar(
            @PathVariable Integer id) {

        textosService.habilitar(id);

        return ResponseEntity.ok().build();
    }


    // =========================================
    // SUBIR DOCUMENTO DIGITAL
    // =========================================

    @PostMapping("/upload")
    public ResponseEntity<?> subirDocumento(
            @RequestParam("archivo") MultipartFile archivo) {

        try {

            String nombreArchivo =
                    fileStorageService.guardarDocumento(archivo);

            return ResponseEntity.ok(
                    Map.of("docum", nombreArchivo)
            );

        } catch (Exception e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage() != null
                                    ? e.getMessage()
                                    : "Error al subir el documento."
                    ));
        }
    }
}
