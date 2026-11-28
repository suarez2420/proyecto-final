package com.example.ProyectoSuarez.service;

import com.example.ProyectoSuarez.model.RolesModel;
import com.example.ProyectoSuarez.model.Dto.RolRequestDTO;
import com.example.ProyectoSuarez.model.Dto.RolResponseDTO;
import com.example.ProyectoSuarez.repository.RolesRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RolesService {

    @Autowired
    private RolesRepo rolesRepo;

    @Transactional(readOnly = true)
    public List<RolResponseDTO> listar(String nombre, Integer estado) {
        return rolesRepo.findAll().stream()
                .filter(r -> (nombre == null || r.getNombre().toLowerCase().contains(nombre.toLowerCase())))
                .filter(r -> (estado == null || r.getEstado().equals(estado)))
                .map(this::toDTO) // 👈 Convertimos a DTO para que el controlador lo entienda
                .collect(Collectors.toList());
    }

    // 👇 CAMBIAMOS 'crear' POR 'registrar' (como lo pide tu controlador)

    @Transactional
    public RolResponseDTO registrar(RolRequestDTO dto) {
        // 👇 Ya NO calculamos el nuevoCodr manualmente

        RolesModel rol = RolesModel.builder()
                // .codr(nuevoCodr) ❌ ELIMINA ESTA LÍNEA
                .nombre(dto.getNombre())
                .estado(1) // 1 = Activo
                .build();

        // Al hacer save(), Hibernate hará el INSERT sin el ID y PostgreSQL
        // le asignará el próximo número de la secuencia automáticamente.
        return toDTO(rolesRepo.save(rol));
    }
    @Transactional
    public RolResponseDTO modificar(Integer codr, RolRequestDTO dto) {
        RolesModel rol = rolesRepo.findById(codr)
                .orElseThrow(() -> new RuntimeException("Rol no encontrado"));
        rol.setNombre(dto.getNombre());
        return toDTO(rolesRepo.save(rol));
    }

    // 👇 CAMBIAMOS 'darDeBaja' POR 'anular' (como lo pide tu controlador)
    @Transactional
    public void anular(Integer codr) {
        RolesModel rol = rolesRepo.findById(codr).orElseThrow();
        rol.setEstado(0);
        rolesRepo.save(rol);
    }

    @Transactional
    public void habilitar(Integer codr) {
        RolesModel rol = rolesRepo.findById(codr).orElseThrow();
        rol.setEstado(1);
        rolesRepo.save(rol);
    }

    // 👇 Método para convertir la Entidad al DTO de respuesta
    private RolResponseDTO toDTO(RolesModel r) {
        return RolResponseDTO.builder()
                .codr(r.getCodr())
                .nombre(r.getNombre())
                .estado(r.getEstado())
                .build();
    }
}