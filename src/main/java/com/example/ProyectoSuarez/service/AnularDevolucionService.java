
package com.example.ProyectoSuarez.service;

import com.example.ProyectoSuarez.model.*;
import com.example.ProyectoSuarez.model.Dto.DevolucionResponseDTO;
import com.example.ProyectoSuarez.repository.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AnularDevolucionService {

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

    // LISTAR DEVOLUCIONES
    @Transactional(readOnly = true)
    public List<DevolucionResponseDTO> listar(Integer estado) {

        List<MDevolModel> devoluciones =
                (estado == null)
                        ? mdevolRepo.findAll()
                        : mdevolRepo.findByEstado(estado);

        return devoluciones.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // ANULAR DEVOLUCION
    @Transactional
    public void anularDevolucion(Integer codip) {

        // 1. Buscar devolución
        MDevolModel devolucion = mdevolRepo.findById(codip)
                .orElseThrow(() ->
                        new RuntimeException("Devolución no encontrada"));

        // 2. Verificar que esté activa
        if (devolucion.getEstado() == 0) {
            throw new RuntimeException(
                    "Esta devolución ya se encuentra anulada");
        }

        // 3. Buscar ejemplares devueltos
        List<DDevolModel> detalles =
                ddevolRepo.findByIdCodip(codip);

        if (detalles.isEmpty()) {
            throw new RuntimeException(
                    "La devolución no tiene ejemplares registrados");
        }

        // 4. Anular cabecera
        devolucion.setEstado(0);
        mdevolRepo.save(devolucion);

        // 5. Revertir ejemplares
        for (DDevolModel detalle : detalles) {

            Integer codinv = detalle.getId().getCodinv();

            // Volver el detalle del préstamo a PRESTADO
            DPrestamoId idPrestamo =
                    new DPrestamoId(codip, codinv);

            DPrestamoModel detallePrestamo =
                    dprestamoRepo.findById(idPrestamo)
                            .orElseThrow(() ->
                                    new RuntimeException(
                                            "No se encontró el detalle del préstamo: "
                                                    + codinv));

            detallePrestamo.setEstado(1);
            dprestamoRepo.save(detallePrestamo);

            // Volver el ejemplar a OCUPADO
            EjemplaresModel ejemplar =
                    ejemplaresRepo.findById(codinv)
                            .orElseThrow(() ->
                                    new RuntimeException(
                                            "No se encontró el ejemplar: "
                                                    + codinv));

            ejemplar.setDisponible(0);
            ejemplaresRepo.save(ejemplar);
        }
    }

    // CONVERTIR A DTO
    private DevolucionResponseDTO toDTO(MDevolModel m) {

        String nombreEstudiante = "Desconocido";

        MPrestamoModel prestamo =
                mprestamoRepo.findById(m.getCodip()).orElse(null);

        if (prestamo != null
                && prestamo.getDatos() != null
                && prestamo.getDatos().getPersona() != null) {

            PersonasModel persona =
                    prestamo.getDatos().getPersona();

            nombreEstudiante =
                    persona.getNombre() + " " + persona.getAp();
        }

        List<DevolucionResponseDTO.DetalleDTO> detalleDTO =
                ddevolRepo.findByIdCodip(m.getCodip())
                        .stream()
                        .map(d -> {

                            EjemplaresModel ej =
                                    ejemplaresRepo.findById(
                                            d.getId().getCodinv()
                                    ).orElse(null);

                            return DevolucionResponseDTO.DetalleDTO.builder()
                                    .codinv(d.getId().getCodinv())
                                    .tituloEjemplar(
                                            ej != null && ej.getTexto() != null
                                                    ? ej.getTexto().getTitulo()
                                                    : "Desconocido"
                                    )
                                    .build();
                        })
                        .collect(Collectors.toList());

        return DevolucionResponseDTO.builder()
                .codip(m.getCodip())
                .fecha(m.getFecha())
                .estado(m.getEstado())
                .nombreEstudiante(nombreEstudiante)
                .detalle(detalleDTO)
                .build();
    }
}
