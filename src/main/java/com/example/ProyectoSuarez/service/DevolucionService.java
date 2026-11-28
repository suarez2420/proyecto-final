package com.example.ProyectoSuarez.service;

import com.example.ProyectoSuarez.model.*;
import com.example.ProyectoSuarez.model.Dto.DevolucionRequestDTO;
import com.example.ProyectoSuarez.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class DevolucionService {

    @Autowired
    private MDevolRepo mdevolRepo;
    @Autowired
    private DDevolRepo ddevolRepo;
    @Autowired
    private MPrestamoRepo mprestamoRepo;
    @Autowired
    private DPrestamoRepo dprestamoRepo;
    @Autowired
    private EjemplaresRepo ejemplaresRepo;
    @Transactional
    public void registrarDevolucion(DevolucionRequestDTO dto) {
        // Validar que el préstamo existe
        if (!mprestamoRepo.existsById(dto.getCodip())) {
            throw new RuntimeException("El préstamo no existe.");
        }

        // 1. Guardar en MDEVOL (Cabecera) si no existe
        if (!mdevolRepo.existsById(dto.getCodip())) {
            MDevolModel devolucion = new MDevolModel();
            devolucion.setCodip(dto.getCodip());
            devolucion.setFecha(LocalDate.now());
            devolucion.setEstado(1);
            devolucion.setLogin(dto.getLoginUsuario() != null ? dto.getLoginUsuario() : "SISTEMA");
            mdevolRepo.saveAndFlush(devolucion);
        }

        // 2. Procesar cada ejemplar devuelto
        for (Integer codinv : dto.getEjemplaresDevueltos()) {

            // A. Guardar en DDEVOL (Detalle)
            DDevolId ddevolId = new DDevolId(dto.getCodip(), codinv);
            DDevolModel detalleDevolucion = new DDevolModel();
            detalleDevolucion.setId(ddevolId);
            ddevolRepo.saveAndFlush(detalleDevolucion);

            // B. Actualizar DPRESTAMO (Estado 0 = Devuelto) - COMO PIDE EL PDF
            DPrestamoId dprestamoId = new DPrestamoId(dto.getCodip(), codinv);
            DPrestamoModel detallePrestamo = dprestamoRepo.findById(dprestamoId).orElse(null);
            if (detallePrestamo != null) {
                detallePrestamo.setEstado(0);
                dprestamoRepo.save(detallePrestamo);
            }

            // C. Actualizar EJEMPLARES (Disponible 1 = Libre) para que se pueda prestar de nuevo
            EjemplaresModel ejemplar = ejemplaresRepo.findById(codinv).orElse(null);
            if (ejemplar != null) {
                ejemplar.setDisponible(1);
                ejemplaresRepo.save(ejemplar);
            }
        }
    }
}