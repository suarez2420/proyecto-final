package com.example.ProyectoSuarez.service;

import com.example.ProyectoSuarez.model.EjemplaresModel;
import com.example.ProyectoSuarez.model.TextosModel;
import com.example.ProyectoSuarez.model.Dto.EjemplaresDTO;
import com.example.ProyectoSuarez.model.TipotexModel;
import com.example.ProyectoSuarez.repository.EjemplaresRepo;
import com.example.ProyectoSuarez.repository.TextosRepo;
import com.example.ProyectoSuarez.repository.TipotexRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class EjemplaresService {

    @Autowired private EjemplaresRepo ejemplaresRepo;
    @Autowired private TextosRepo textosRepo;
    @Autowired private TipotexRepo tipotexRepo;
    @Transactional(readOnly = true)
    public List<EjemplaresDTO> listarPorTexto(Integer codt, Integer estado) {
        return ejemplaresRepo.findAll().stream()
                .filter(e -> e.getTexto().getCodt().equals(codt))
                .filter(e -> (estado == null || e.getEstado().equals(estado)))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public EjemplaresDTO crear(Integer codt, Integer codinv, String perResp) {
        // Validar que no exista el código de inventario
        if (ejemplaresRepo.existsById(codinv)) {
            throw new RuntimeException("El Nro. de Inventario ya existe");
        }

        TextosModel texto = textosRepo.findById(codt)
                .orElseThrow(() -> new RuntimeException("Texto no encontrado"));

        EjemplaresModel ejemplar = EjemplaresModel.builder()
                .codinv(codinv)
                .disponible(1) // 1 = Libre
                .estado(1)     // 1 = Activo
                .texto(texto)
                .perResp(perResp)
                .build();

        ejemplaresRepo.save(ejemplar);
        return toDTO(ejemplar);
    }

    @Transactional
    public EjemplaresDTO modificar(Integer codinvViejo, Integer codinvNuevo) {
        EjemplaresModel ejemplar = ejemplaresRepo.findById(codinvViejo)
                .orElseThrow(() -> new RuntimeException("Ejemplar no encontrado"));

        // Si cambia el código de inventario, hay que crear uno nuevo y borrar el viejo
        // porque es la llave primaria y JPA no permite actualizarla fácilmente.
        if (!codinvViejo.equals(codinvNuevo)) {
            if (ejemplaresRepo.existsById(codinvNuevo)) {
                throw new RuntimeException("El nuevo Nro. de Inventario ya existe");
            }
            EjemplaresModel nuevo = EjemplaresModel.builder()
                    .codinv(codinvNuevo)
                    .disponible(ejemplar.getDisponible())
                    .estado(ejemplar.getEstado())
                    .texto(ejemplar.getTexto())
                    .perResp(ejemplar.getPerResp())
                    .perAnula(ejemplar.getPerAnula())
                    .build();
            ejemplaresRepo.delete(ejemplar);
            ejemplaresRepo.save(nuevo);
            return toDTO(nuevo);
        }

        return toDTO(ejemplar);
    }

    @Transactional
    public void darDeBaja(Integer codinv) {
        EjemplaresModel ejemplar = ejemplaresRepo.findById(codinv).orElseThrow();
        ejemplar.setEstado(0);
        ejemplaresRepo.save(ejemplar);
    }

    @Transactional
    public void habilitar(Integer codinv) {
        EjemplaresModel ejemplar = ejemplaresRepo.findById(codinv).orElseThrow();
        ejemplar.setEstado(1);
        ejemplaresRepo.save(ejemplar);
    }
    private EjemplaresDTO toDTO(EjemplaresModel e) {
        String titulo = "Sin título";
        Integer codt = null;
        String documento = null;

        if (e.getTexto() != null) {
            titulo = e.getTexto().getTitulo();
            codt = e.getTexto().getCodt();

            // 👇 CAMBIA findByTexto_Codt por findByCodt
            List<TipotexModel> tipotextos = tipotexRepo.findByCodt(codt);

            if (tipotextos != null && !tipotextos.isEmpty()) {
                // Buscamos el primer registro que tenga un documento asignado
                documento = tipotextos.stream()
                        .map(TipotexModel::getDocum)
                        .filter(doc -> doc != null && !doc.trim().isEmpty())
                        .findFirst()
                        .orElse(null);
            }
        }

        return EjemplaresDTO.builder()
                .codinv(e.getCodinv())
                .disponible(e.getDisponible())
                .estado(e.getEstado())
                .codt(codt)
                .tituloTexto(titulo)
                .documento(documento) // 👈 Enviamos el PDF a Angular
                .build();
    }
    @Transactional(readOnly = true)
    public List<EjemplaresDTO> listarDisponibles() {
        // 👇 Usamos el método del repositorio en lugar de findAll()
        return ejemplaresRepo.findByDisponibleAndEstado(1, 1).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
    @Transactional(readOnly = true)
    public EjemplaresDTO obtener(Integer codinv) {
        EjemplaresModel ejemplar = ejemplaresRepo.findById(codinv)
                .orElseThrow(() -> new RuntimeException("Ejemplar no encontrado"));
        return toDTO(ejemplar);
    }
}