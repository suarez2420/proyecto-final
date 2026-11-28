package com.example.ProyectoSuarez.service;

import com.example.ProyectoSuarez.model.MenusModel;
import com.example.ProyectoSuarez.model.Dto.MenuDTO;
import com.example.ProyectoSuarez.repository.MenusRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MenusService {

    @Autowired
    private MenusRepo menusRepo;

    @Transactional(readOnly = true)
    public List<MenuDTO> listar(String nombre, Integer estado) {
        return menusRepo.findAll().stream()
                .filter(m -> (nombre == null || m.getNombre().toLowerCase().contains(nombre.toLowerCase())))
                .filter(m -> (estado == null || m.getEstado().equals(estado)))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public MenuDTO registrar(String nombre) {
        MenusModel menu = MenusModel.builder()
                .nombre(nombre)
                .estado(1) // Activo por defecto
                .build();
        return toDTO(menusRepo.save(menu));
    }

    @Transactional
    public MenuDTO modificar(Integer codm, String nombre) {
        MenusModel menu = menusRepo.findById(codm)
                .orElseThrow(() -> new RuntimeException("Menú no encontrado"));
        menu.setNombre(nombre);
        return toDTO(menusRepo.save(menu));
    }

    @Transactional
    public void anular(Integer codm) {
        MenusModel menu = menusRepo.findById(codm).orElseThrow();
        menu.setEstado(0);
        menusRepo.save(menu);
    }

    @Transactional
    public void habilitar(Integer codm) {
        MenusModel menu = menusRepo.findById(codm)
                .orElseThrow(() -> new RuntimeException("Menú no encontrado"));
        menu.setEstado(1); // 1 = Activo
        menusRepo.save(menu);
    }
    private MenuDTO toDTO(MenusModel m) {
        return MenuDTO.builder()
                .codM(m.getCodm())
                .nombre(m.getNombre())
                .estado(m.getEstado())
                .build(); // No cargamos procesos aquí para que sea rápido
    }
}