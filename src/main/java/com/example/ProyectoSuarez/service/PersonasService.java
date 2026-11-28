package com.example.ProyectoSuarez.service;

import com.example.ProyectoSuarez.model.*;
import com.example.ProyectoSuarez.model.Dto.PersonaDTO;
import com.example.ProyectoSuarez.model.Dto.PersonaRequestDTO;
import com.example.ProyectoSuarez.repository.*;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.ProyectoSuarez.repository.UsuarioRepo;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PersonasService {

    @Autowired private PersonasRepo personasRepo;
    @Autowired private DatosRepo datosRepo;
    @Autowired private TelefonosRepo telefonosRepo;
    @Autowired private UsuarioRepo usuarioRepo;

    // =========================================================
    // LISTAR con filtros
    // =========================================================
    @Transactional
    public List<PersonaDTO> listar(String filtro, Integer estado, Character tipoper) {

        List<PersonasModel> todas = personasRepo.findAll();

        return todas.stream()
                .filter(p -> {
                    if (filtro == null || filtro.isBlank()) return true;
                    String f = filtro.toLowerCase().trim();
                    return (p.getNombre() != null && p.getNombre().toLowerCase().contains(f))
                            || (p.getAp()     != null && p.getAp().toLowerCase().contains(f))
                            || (p.getAm()     != null && p.getAm().toLowerCase().contains(f));
                })
                .filter(p -> estado == null || p.getEstado().equals(estado))
                .filter(p -> tipoper == null || p.getTipoper().equals(tipoper))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
    // =========================================================
    // LISTAR SOLO PERSONAS CON CI (Para Préstamos)
    // =========================================================
    @Transactional
    public List<PersonaDTO> listarConCi() {
        return personasRepo.findPersonasConCi().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
    // =========================================================
    // OBTENER por ID
    // =========================================================
    @Transactional
    public PersonaDTO obtener(Integer codper) {
        PersonasModel persona = personasRepo.findById(codper)
                .orElseThrow(() -> new RuntimeException("Persona no encontrada"));
        return toDTO(persona);
    }

    // =========================================================
    // CREAR

    @Transactional
    public PersonaDTO crear(PersonaRequestDTO dto) {

        // 👇 1. VALIDACIÓN: Nombre y al menos un apellido
        if (dto.getNombre() == null || dto.getNombre().trim().isEmpty()) {
            throw new RuntimeException("El nombre es obligatorio");
        }

        boolean tieneAp = dto.getAp() != null && !dto.getAp().trim().isEmpty();
        boolean tieneAm = dto.getAm() != null && !dto.getAm().trim().isEmpty();

        if (!tieneAp && !tieneAm) {
            throw new RuntimeException("Debe ingresar al menos un apellido (paterno o materno)");
        }

        // 👇 2. VALIDACIÓN: Carnet único (solo si se ingresó uno)
        if (dto.getCi() != null && datosRepo.existsById(dto.getCi())) {
            throw new RuntimeException("Ya existe una persona con esa cédula (CI)");
        }

        // 👇 3. CALCULAR EL NUEVO CÓDIGO (Esto es lo que faltaba)
        Integer nuevoCodper = personasRepo.findAll().stream()
                .mapToInt(PersonasModel::getCodper)
                .max().orElse(0) + 1;

        // 👇 4. CREAR Y GUARDAR LA PERSONA (Esto también faltaba)
        PersonasModel persona = PersonasModel.builder()
                .codper(nuevoCodper)
                .nombre(dto.getNombre())
                .ap(dto.getAp())
                .am(dto.getAm())
                .genero(dto.getGenero())
                .estado(1)
                .tipoper(dto.getTipoper())
                .foto(dto.getFoto())
                .build();

        personasRepo.save(persona);

        // 👇 5. GUARDAR CARNET (Solo si no es nulo)
        if (dto.getCi() != null) {
            DatosModel datos = DatosModel.builder()
                    .ci(dto.getCi())
                    .persona(persona)
                    .build();
            datosRepo.save(datos);
        }

        // 👇 6. GUARDAR TELÉFONOS
        if (dto.getTelefonos() != null) {
            for (String numero : dto.getTelefonos()) {
                if (numero != null && !numero.isBlank()) {
                    TelefonosModel tel = TelefonosModel.builder()
                            .codper(nuevoCodper)
                            .numero(numero.trim())
                            .build();
                    telefonosRepo.save(tel);
                }
            }
        }

        return toDTO(persona);
    }
    // =========================================================
    // MODIFICAR (con SQL nativo para evitar conflictos)
    // =========================================================
    @Transactional
    public PersonaDTO modificar(Integer codper, PersonaRequestDTO dto) {

        // 1. Buscar la persona
        PersonasModel persona = personasRepo.findById(codper)
                .orElseThrow(() -> new RuntimeException("Persona no encontrada"));

        // 2. Validar que el CI no lo use OTRA persona
        if (dto.getCi() != null) {
            DatosModel existente = datosRepo.findById(dto.getCi()).orElse(null);
            if (existente != null &&
                    !existente.getPersona().getCodper().equals(codper)) {
                throw new RuntimeException("Ya existe otra persona con esa cédula (CI)");
            }
        }

        // 3. Actualizar datos personales
        persona.setNombre(dto.getNombre());
        persona.setAp(dto.getAp());
        persona.setAm(dto.getAm());
        persona.setGenero(dto.getGenero());
        persona.setTipoper(dto.getTipoper());
        if (dto.getFoto() != null) persona.setFoto(dto.getFoto());
        personasRepo.save(persona);

        // 4. Actualizar CI con SQL NATIVO
        if (dto.getCi() != null) {
            DatosModel datosActual = datosRepo.findByPersona_Codper(codper).orElse(null);

            if (datosActual == null) {
                // No existe → INSERT
                datosRepo.insertDatosNative(dto.getCi(), codper);
            }
            else if (!datosActual.getCi().equals(dto.getCi())) {
                // Existe y el CI cambió → DELETE + INSERT
                datosRepo.deleteByCodperNative(codper);
                datosRepo.insertDatosNative(dto.getCi(), codper);
            }
            // Si el CI es el mismo → no hacer nada
        }

        // 5. Actualizar teléfonos
        if (dto.getTelefonos() != null) {
            telefonosRepo.deleteByCodper(codper);
            for (String numero : dto.getTelefonos()) {
                if (numero != null && !numero.isBlank()) {
                    TelefonosModel tel = TelefonosModel.builder()
                            .codper(codper)
                            .numero(numero.trim())
                            .build();
                    telefonosRepo.save(tel);
                }
            }
        }

        // Recargar datos frescos
        PersonasModel personaActualizada = personasRepo.findById(codper).orElse(persona);
        return toDTO(personaActualizada);
    }

    // =========================================================
    // BAJA LÓGICA
    // =========================================================
    @Transactional
    public void darDeBaja(Integer codper) {
        PersonasModel persona = personasRepo.findById(codper)
                .orElseThrow(() -> new RuntimeException("Persona no encontrada"));
        persona.setEstado(0);
        personasRepo.save(persona);
    }

    // =========================================================
    // HABILITAR
    // =========================================================
    @Transactional
    public void habilitar(Integer codper) {
        PersonasModel persona = personasRepo.findById(codper)
                .orElseThrow(() -> new RuntimeException("Persona no encontrada"));
        persona.setEstado(1);
        personasRepo.save(persona);
    }

    // =========================================================
    // ACTUALIZAR FOTO
    // =========================================================
    @Transactional
    public void actualizarFoto(Integer codper, String nombreFoto) {
        PersonasModel p = personasRepo.findById(codper)
                .orElseThrow(() -> new RuntimeException("Persona no encontrada"));
        p.setFoto(nombreFoto);
        personasRepo.save(p);
    }

    // =========================================================
    // MAPPER
    // =========================================================
    private PersonaDTO toDTO(PersonasModel p) {

        Integer ci = null;

        if (p.getDatos() != null) {
            ci = p.getDatos().getCi();
        }

        List<String> telefonos = telefonosRepo
                .findByCodper(p.getCodper())
                .stream()
                .map(TelefonosModel::getNumero)
                .collect(Collectors.toList());

        // Buscar directamente el usuario asociado a la persona
        UsuarioE usuarioAsociado = usuarioRepo
                .findByPersona_Codper(p.getCodper())
                .orElse(null);

        boolean tieneAcceso = usuarioAsociado != null;

        String username = tieneAcceso
                ? usuarioAsociado.getUsername()
                : null;

        return PersonaDTO.builder()
                .codper(p.getCodper())
                .ci(ci)
                .nombre(p.getNombre())
                .ap(p.getAp())
                .am(p.getAm())
                .genero(p.getGenero())
                .estado(p.getEstado())
                .tipoper(p.getTipoper())
                .foto(p.getFoto())
                .telefonos(telefonos)
                .tieneAcceso(tieneAcceso)
                .username(username)
                .build();
    }

}