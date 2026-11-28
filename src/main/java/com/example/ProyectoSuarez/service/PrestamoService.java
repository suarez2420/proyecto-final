package com.example.ProyectoSuarez.service;

import com.example.ProyectoSuarez.model.*;
import com.example.ProyectoSuarez.model.Dto.PrestamoRequestDTO;
import com.example.ProyectoSuarez.model.Dto.PrestamoResponseDTO;
import com.example.ProyectoSuarez.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PrestamoService {

    @Autowired private MPrestamoRepo mprestamoRepo;
    @Autowired private DPrestamoRepo dprestamoRepo;
    @Autowired private EjemplaresRepo ejemplaresRepo;
    @Autowired private DatosRepo datosRepo;
    @Autowired private UsuarioRepo usuarioRepo;

    @Transactional(readOnly = true)
    public List<PrestamoResponseDTO> listar(Integer estado) {
        return mprestamoRepo.findAll().stream()
                .filter(m -> (estado == null || m.getEstado().equals(estado)))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PrestamoResponseDTO> listarConFiltros(
            Integer estado, LocalDate fechaInicio, LocalDate fechaFin, String estudiante) {
        return mprestamoRepo.buscarConFiltros(estado, fechaInicio, fechaFin, estudiante)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PrestamoResponseDTO> listarMisPrestamos(String login) {
        UsuarioE usuario = usuarioRepo.buscarUsuarioConRoles(login)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado: " + login));

        Integer codper = usuario.getPersona().getCodper();

        return mprestamoRepo.findByDatos_Persona_CodperOrderByFechaDesc(codper).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public PrestamoResponseDTO crear(PrestamoRequestDTO dto, String loginUsuario) {
        Integer nuevoCodip = mprestamoRepo.findAll().stream()
                .mapToInt(MPrestamoModel::getCodip).max().orElse(0) + 1;

        DatosModel estudiante = datosRepo.findByPersona_Codper(dto.getCodper())
                .orElseThrow(() -> new RuntimeException("El estudiante no tiene ficha en la tabla DATOS."));

        MPrestamoModel prestamo = MPrestamoModel.builder()
                .codip(nuevoCodip).fecha(dto.getFecha()).fini(dto.getFini()).ffin(dto.getFfin())
                .tipopres(dto.getTipopres()).estado(1).datos(estudiante).login(loginUsuario).build();
        mprestamoRepo.save(prestamo);

        for (Integer codinv : dto.getEjemplaresIds()) {
            EjemplaresModel ejemplar = ejemplaresRepo.findById(codinv)
                    .orElseThrow(() -> new RuntimeException("Ejemplar no encontrado: " + codinv));

            DPrestamoId detalleId = new DPrestamoId(nuevoCodip, codinv);
            DPrestamoModel detalle = DPrestamoModel.builder().id(detalleId).estado(1).build();
            dprestamoRepo.save(detalle);

            ejemplar.setDisponible(0);
            ejemplaresRepo.save(ejemplar);
        }
        return toDTO(prestamo);
    }

    @Transactional
    public void darDeBaja(Integer codip) {
        MPrestamoModel prestamo = mprestamoRepo.findById(codip)
                .orElseThrow(() -> new RuntimeException("Préstamo no encontrado"));
        prestamo.setEstado(0);
        mprestamoRepo.save(prestamo);

        List<DPrestamoModel> detalles = dprestamoRepo.findAll().stream()
                .filter(d -> d.getId().getCodip().equals(codip))
                .collect(Collectors.toList());

        for (DPrestamoModel detalle : detalles) {
            detalle.setEstado(0);
            dprestamoRepo.save(detalle);

            EjemplaresModel ejemplar = ejemplaresRepo.findById(detalle.getId().getCodinv()).orElse(null);
            if (ejemplar != null) {
                ejemplar.setDisponible(1);
                ejemplaresRepo.save(ejemplar);
            }
        }
    }

    private PrestamoResponseDTO toDTO(MPrestamoModel m) {
        List<PrestamoResponseDTO.DetallePrestamoDTO> detalle = dprestamoRepo.findAll().stream()
                .filter(d -> d.getId().getCodip().equals(m.getCodip()))
                .map(d -> {
                    EjemplaresModel ej = ejemplaresRepo.findById(d.getId().getCodinv()).orElse(null);
                    return PrestamoResponseDTO.DetallePrestamoDTO.builder()
                            .codinv(d.getId().getCodinv())
                            .tituloEjemplar(ej != null && ej.getTexto() != null ? ej.getTexto().getTitulo() : "Desconocido")
                            .estado(d.getEstado()).build();
                }).collect(Collectors.toList());

        String nombreCompleto = "";
        Integer ciEstudiante = null;
        Integer codperEstudiante = null;

        if (m.getDatos() != null && m.getDatos().getPersona() != null) {
            PersonasModel p = m.getDatos().getPersona();
            nombreCompleto = p.getNombre() + " " + p.getAp() + " " + (p.getAm() != null ? p.getAm() : "");
            codperEstudiante = p.getCodper();
            ciEstudiante = m.getDatos().getCi();
        }

        return PrestamoResponseDTO.builder()
                .codip(m.getCodip()).fecha(m.getFecha()).fini(m.getFini()).ffin(m.getFfin())
                .tipopres(m.getTipopres()).estado(m.getEstado()).ci(ciEstudiante)
                .codper(codperEstudiante).nombreEstudiante(nombreCompleto.trim()).detalle(detalle).build();
    }
}