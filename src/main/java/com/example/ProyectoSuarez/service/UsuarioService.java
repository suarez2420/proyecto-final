package com.example.ProyectoSuarez.service;

import com.example.ProyectoSuarez.model.UsuarioE;
import com.example.ProyectoSuarez.model.Dto.CambiarPasswordDTO;
import com.example.ProyectoSuarez.repository.UsuarioRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepo usuarioRepo;

    @Autowired
    private PasswordEncoder passwordEncoder; // 👈 Inyectamos el encriptador de Spring Security

    @Transactional
    public void modificarPassword(CambiarPasswordDTO dto) {
        // 1. Validar que las contraseñas coincidan
        if (!dto.getPassword().equals(dto.getRepetirPassword())) {
            throw new RuntimeException("Las contraseñas no coinciden");
        }

        // 2. Buscar al usuario por su login
        UsuarioE usuario = usuarioRepo.findById(dto.getLogin())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        // 3. Encriptar la nueva contraseña antes de guardarla
        usuario.setPassword(passwordEncoder.encode(dto.getPassword()));

        // 4. Guardar en la base de datos
        usuarioRepo.save(usuario);
    }
}