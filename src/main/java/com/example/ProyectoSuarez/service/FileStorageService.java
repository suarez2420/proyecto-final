
package com.example.ProyectoSuarez.service;

import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path fotosLocation =
            Paths.get("uploads/fotos").toAbsolutePath().normalize();

    private final Path documentosLocation =
            Paths.get("uploads/documentos").toAbsolutePath().normalize();

    public FileStorageService() {
        try {
            Files.createDirectories(fotosLocation);
            Files.createDirectories(documentosLocation);
        } catch (IOException ex) {
            throw new RuntimeException(
                    "No se pudieron crear los directorios de almacenamiento.",
                    ex
            );
        }
    }

    // Guardar fotografías de personas
    public String guardar(MultipartFile file, Integer id) {

        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Debe seleccionar una fotografía.");
        }

        String fileName = StringUtils.cleanPath(
                file.getOriginalFilename()
        );

        if (fileName.contains("..")) {
            throw new RuntimeException(
                    "El nombre del archivo contiene una ruta inválida."
            );
        }

        String nuevoNombre = id + "_" + fileName;

        try {
            Path targetLocation = fotosLocation.resolve(nuevoNombre);

            Files.copy(
                    file.getInputStream(),
                    targetLocation,
                    StandardCopyOption.REPLACE_EXISTING
            );

            return nuevoNombre;

        } catch (IOException ex) {
            throw new RuntimeException(
                    "No se pudo guardar la fotografía.",
                    ex
            );
        }
    }

    // Guardar documentos digitales de textos
    public String guardarDocumento(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new RuntimeException(
                    "Debe seleccionar un documento digital."
            );
        }

        String fileName = StringUtils.cleanPath(
                file.getOriginalFilename()
        );

        if (fileName.contains("..")) {
            throw new RuntimeException(
                    "El nombre del archivo contiene una ruta inválida."
            );
        }

        try {

            String extension = "";

            int punto = fileName.lastIndexOf(".");

            if (punto >= 0) {
                extension = fileName.substring(punto);
            }

            String nombreUnico = UUID.randomUUID() + extension;

            Path targetLocation =
                    documentosLocation.resolve(nombreUnico).normalize();

            if (!targetLocation.startsWith(documentosLocation)) {
                throw new RuntimeException(
                        "Ruta de archivo inválida."
                );
            }

            Files.copy(
                    file.getInputStream(),
                    targetLocation
            );

            return nombreUnico;

        } catch (IOException ex) {
            throw new RuntimeException(
                    "No se pudo guardar el documento digital.",
                    ex
            );
        }
    }
}
