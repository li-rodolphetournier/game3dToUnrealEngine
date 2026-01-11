#pragma once

#include <vector>
#include <string>
#include <cstdint>
#include <glm/glm.hpp>

namespace ModelMigrator {

/**
 * Helper pour la lecture de données binaires.
 * 
 * Gère automatiquement l'avancement du curseur et la vérification
 * des bornes pour une lecture sécurisée.
 */
class BinaryReader {
public:
    /**
     * Construit un reader depuis un vector de bytes.
     */
    explicit BinaryReader(const std::vector<uint8_t>& data);
    
    /**
     * Construit un reader depuis un pointeur et une taille.
     */
    BinaryReader(const uint8_t* data, size_t size);
    
    // === Primitives ===
    
    uint8_t ReadUInt8();
    int8_t ReadInt8();
    uint16_t ReadUInt16();
    int16_t ReadInt16();
    uint32_t ReadUInt32();
    int32_t ReadInt32();
    uint64_t ReadUInt64();
    int64_t ReadInt64();
    float ReadFloat();
    double ReadDouble();
    
    // === Vecteurs et matrices (GLM) ===
    
    glm::vec2 ReadVec2();
    glm::vec3 ReadVec3();
    glm::vec4 ReadVec4();
    glm::mat4 ReadMat4();
    
    // === Strings ===
    
    /**
     * Lit une string de longueur fixe.
     */
    std::string ReadString(size_t length);
    
    /**
     * Lit une string préfixée par sa longueur (uint16).
     */
    std::string ReadLengthPrefixedString();
    
    /**
     * Lit une string terminée par un caractère nul.
     */
    std::string ReadNullTerminatedString();
    
    // === Raw bytes ===
    
    /**
     * Lit des bytes bruts dans un buffer.
     */
    void Read(void* dest, size_t size);
    
    /**
     * Lit des bytes bruts et retourne un vector.
     */
    std::vector<uint8_t> ReadBytes(size_t count);
    
    // === Navigation ===
    
    /**
     * Retourne la position actuelle.
     */
    size_t Position() const;
    
    /**
     * Se déplace à une position absolue.
     */
    void Seek(size_t pos);
    
    /**
     * Avance de N bytes.
     */
    void Skip(size_t bytes);
    
    /**
     * Vérifie si on est à la fin des données.
     */
    bool Eof() const;
    
    /**
     * Retourne le nombre de bytes restants.
     */
    size_t Remaining() const;

private:
    /**
     * Vérifie qu'on peut lire N bytes.
     */
    void CheckBounds(size_t bytesToRead) const;
    
    /**
     * Retourne le pointeur vers les données.
     */
    const uint8_t* Data() const;
    
    /**
     * Retourne la taille totale.
     */
    size_t Size() const;
    
    // Données (soit vector soit pointeur)
    std::vector<uint8_t> m_data;
    const uint8_t* m_dataPtr{nullptr};
    size_t m_dataSize{0};
    bool m_ownsData{true};
    
    // Position courante
    size_t m_pos{0};
};

} // namespace ModelMigrator

