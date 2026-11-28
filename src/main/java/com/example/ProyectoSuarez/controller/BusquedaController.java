package com.example.ProyectoSuarez.controller;

import com.example.ProyectoSuarez.model.Dto.EjemplarBusquedaDTO;
import com.example.ProyectoSuarez.repository.EjemplaresRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/busqueda")
@CrossOrigin(origins = "http://localhost:4200")
public class BusquedaController {

    @Autowired
    private EjemplaresRepo ejemplaresRepo;

    @GetMapping("/ejemplares")
    public ResponseEntity<List<EjemplarBusquedaDTO>> buscar(
            @RequestParam(required = false) String titulo,
            @RequestParam(required = false) String autor,
            @RequestParam(required = false) Integer coda,
            @RequestParam(required = false) Integer code,
            @RequestParam(required = false) Integer codtipo
    ) {
        // Convertimos cadenas vacías a null para que la consulta SQL los ignore
        if (titulo != null && titulo.trim().isEmpty()) titulo = null;
        if (autor != null && autor.trim().isEmpty()) autor = null;

        List<EjemplarBusquedaDTO> resultados = ejemplaresRepo.buscarEjemplares(titulo, autor, coda, code, codtipo);
        return ResponseEntity.ok(resultados);
    }
}