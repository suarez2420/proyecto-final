
package com.example.ProyectoSuarez.service;

import com.example.ProyectoSuarez.model.*;
import com.example.ProyectoSuarez.model.Dto.TextosDTO;
import com.example.ProyectoSuarez.repository.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TextosService {

    @Autowired
    private TextosRepo textosRepo;

    @Autowired
    private AreasRepo areasRepo;

    @Autowired
    private EditorialesRepo editorialesRepo;

    @Autowired
    private AutoresRepo autoresRepo;

    @Autowired
    private TiposRepo tiposRepo;

    @Autowired
    private TipotexRepo tipotexRepo;

    @Autowired
    private EscribenRepo escribenRepo;


    // =========================================
    // LISTAR TEXTOS
    // =========================================

    @Transactional(readOnly = true)
    public List<TextosDTO> listar(
            String filtro,
            Integer estado,
            Integer code,
            Integer coda,
            Integer coditipo) {

        return textosRepo.findAll().stream()

                .filter(t -> filtro == null
                        || (t.getTitulo() != null
                        && t.getTitulo().toLowerCase()
                        .contains(filtro.toLowerCase())))

                .filter(t -> estado == null
                        || estado.equals(t.getEstado()))

                .filter(t -> code == null
                        || (t.getEditorial() != null
                        && code.equals(t.getEditorial().getCode())))

                .filter(t -> coda == null
                        || (t.getArea() != null
                        && coda.equals(t.getArea().getCoda())))

                .filter(t -> coditipo == null
                        || tipotexRepo.findByCodt(t.getCodt())
                        .stream()
                        .anyMatch(tt ->
                                coditipo.equals(tt.getCoditipo())))

                .map(this::toDTO)

                .collect(Collectors.toList());
    }


    // =========================================
    // VALIDAR TIPO SELECCIONADO
    // =========================================

    private TiposModel validarTipo(
            Integer coditipo,
            String docum) {

        if (coditipo == null) {
            throw new RuntimeException(
                    "Debe seleccionar un tipo."
            );
        }

        TiposModel tipo = tiposRepo.findById(coditipo)
                .orElseThrow(() ->
                        new RuntimeException("Tipo no encontrado")
                );

        if (!Integer.valueOf(1).equals(tipo.getEstado())) {
            throw new RuntimeException(
                    "El tipo seleccionado está inactivo."
            );
        }

        // SW = 1 significa que necesita documento digital
        if (Integer.valueOf(1).equals(tipo.getSw())) {

            if (docum == null || docum.trim().isEmpty()) {
                throw new RuntimeException(
                        "El tipo seleccionado requiere un documento digital."
                );
            }
        }

        return tipo;
    }


    // =========================================
    // CREAR TEXTO
    // =========================================

    @Transactional
    public TextosDTO crear(TextosDTO dto) {

        Integer nuevoCod = textosRepo.findAll()
                .stream()
                .mapToInt(TextosModel::getCodt)
                .max()
                .orElse(0) + 1;

        AreasModel area = areasRepo.findById(dto.getCoda())
                .orElseThrow(() ->
                        new RuntimeException("Área no encontrada")
                );

        EditorialesModel editorial =
                editorialesRepo.findById(dto.getCode())
                        .orElseThrow(() ->
                                new RuntimeException("Editorial no encontrada")
                        );

        // Validar tipo y documento
        TiposModel tipo = validarTipo(
                dto.getCoditipo(),
                dto.getDocum()
        );

        // Crear texto
        TextosModel texto = TextosModel.builder()
                .codt(nuevoCod)
                .titulo(dto.getTitulo())
                .resumen(dto.getResumen())
                .isbn(dto.getIsbn())
                .edicion(dto.getEdicion())
                .fechapub(dto.getFechapub())
                .estado(1)
                .area(area)
                .editorial(editorial)
                .build();

        textosRepo.save(texto);

        // Crear relación TIPOTEX
        TipotexModel tipotex = TipotexModel.builder()
                .codt(nuevoCod)
                .coditipo(tipo.getCoditipo())
                .docum(
                        Integer.valueOf(1).equals(tipo.getSw())
                                ? dto.getDocum()
                                : null
                )
                .build();

        tipotexRepo.save(tipotex);

        // Guardar autores
        if (dto.getAutoresIds() != null) {

            for (Integer codaAutor : dto.getAutoresIds()) {

                EscribenModel escriben =
                        EscribenModel.builder()
                                .codt(nuevoCod)
                                .coda(codaAutor)
                                .build();

                escribenRepo.save(escriben);
            }
        }

        return toDTO(texto);
    }


    // =========================================
    // MODIFICAR TEXTO
    // =========================================

    @Transactional
    public TextosDTO modificar(Integer codt, TextosDTO dto) {

        TextosModel texto = textosRepo.findById(codt)
                .orElseThrow(() ->
                        new RuntimeException("Texto no encontrado")
                );

        AreasModel area = areasRepo.findById(dto.getCoda())
                .orElseThrow(() ->
                        new RuntimeException("Área no encontrada")
                );

        EditorialesModel editorial =
                editorialesRepo.findById(dto.getCode())
                        .orElseThrow(() ->
                                new RuntimeException("Editorial no encontrada")
                        );

        // Obtener tipo anterior
        List<TipotexModel> anteriores =
                tipotexRepo.findByCodt(codt);

        TipotexModel anterior = anteriores.isEmpty()
                ? null
                : anteriores.get(0);

        // Documento recibido desde el frontend
        String documentoFinal = dto.getDocum();

        // Si no se envió documento nuevo, conservar el anterior
        // únicamente si el tipo seleccionado sigue siendo el mismo.
        if (documentoFinal == null
                || documentoFinal.trim().isEmpty()) {

            if (anterior != null
                    && anterior.getCoditipo()
                    .equals(dto.getCoditipo())) {

                documentoFinal = anterior.getDocum();
            }
        }

        // Validar tipo seleccionado
        TiposModel tipo = validarTipo(
                dto.getCoditipo(),
                documentoFinal
        );

        // Actualizar datos del texto
        texto.setTitulo(dto.getTitulo());
        texto.setResumen(dto.getResumen());
        texto.setIsbn(dto.getIsbn());
        texto.setEdicion(dto.getEdicion());
        texto.setFechapub(dto.getFechapub());
        texto.setArea(area);
        texto.setEditorial(editorial);

        textosRepo.save(texto);

        // Actualizar relación TIPOTEX
        tipotexRepo.deleteAll(anteriores);

        TipotexModel tipotex = TipotexModel.builder()
                .codt(codt)
                .coditipo(tipo.getCoditipo())
                .docum(
                        Integer.valueOf(1).equals(tipo.getSw())
                                ? documentoFinal
                                : null
                )
                .build();

        tipotexRepo.save(tipotex);

        // Actualizar autores
        if (dto.getAutoresIds() != null) {

            escribenRepo.findAll()
                    .stream()
                    .filter(e -> e.getCodt().equals(codt))
                    .forEach(e -> escribenRepo.delete(e));

            for (Integer codaAutor : dto.getAutoresIds()) {

                EscribenModel escriben =
                        EscribenModel.builder()
                                .codt(codt)
                                .coda(codaAutor)
                                .build();

                escribenRepo.save(escriben);
            }
        }

        return toDTO(texto);
    }


    // =========================================
    // DAR DE BAJA
    // =========================================

    @Transactional
    public void darDeBaja(Integer codt) {

        TextosModel texto = textosRepo.findById(codt)
                .orElseThrow(() ->
                        new RuntimeException("Texto no encontrado")
                );

        texto.setEstado(0);

        textosRepo.save(texto);
    }


    // =========================================
    // HABILITAR
    // =========================================

    @Transactional
    public void habilitar(Integer codt) {

        TextosModel texto = textosRepo.findById(codt)
                .orElseThrow(() ->
                        new RuntimeException("Texto no encontrado")
                );

        texto.setEstado(1);

        textosRepo.save(texto);
    }


    // =========================================
    // CONVERTIR A DTO
    // =========================================

    private TextosDTO toDTO(TextosModel t) {

        // Obtener autores
        List<Integer> autoresIds =
                escribenRepo.findAll()
                        .stream()
                        .filter(e -> e.getCodt().equals(t.getCodt()))
                        .map(EscribenModel::getCoda)
                        .collect(Collectors.toList());

        // Obtener tipo y documento
        List<TipotexModel> relaciones =
                tipotexRepo.findByCodt(t.getCodt());

        TipotexModel tipotex = relaciones.isEmpty()
                ? null
                : relaciones.get(0);

        Integer coditipo = null;
        String docum = null;
        String nombreTipo = null;

        if (tipotex != null) {

            coditipo = tipotex.getCoditipo();
            docum = tipotex.getDocum();

            TiposModel tipo = tiposRepo.findById(coditipo)
                    .orElse(null);

            if (tipo != null) {
                nombreTipo = tipo.getNombre();
            }
        }

        return TextosDTO.builder()
                .codt(t.getCodt())
                .titulo(t.getTitulo())
                .resumen(t.getResumen())
                .isbn(t.getIsbn())
                .edicion(t.getEdicion())
                .fechapub(t.getFechapub())
                .estado(t.getEstado())

                .coda(t.getArea().getCoda())
                .nombreArea(t.getArea().getNombre())

                .code(t.getEditorial().getCode())
                .nombreEditorial(t.getEditorial().getNombre())

                .coditipo(coditipo)
                .nombreTipo(nombreTipo)
                .docum(docum)

                .autoresIds(autoresIds)

                .build();
    }
}
