#include "readers/common/BinaryReader.hpp"
#include <stdexcept>
#include <cstring>

namespace ModelMigrator {

BinaryReader::BinaryReader(const std::vector<uint8_t>& data)
    : m_data(data)
    , m_pos(0)
{
}

BinaryReader::BinaryReader(const uint8_t* data, size_t size)
    : m_dataPtr(data)
    , m_dataSize(size)
    , m_pos(0)
    , m_ownsData(false)
{
}

void BinaryReader::CheckBounds(size_t bytesToRead) const
{
    if (m_pos + bytesToRead > Size()) {
        throw std::out_of_range(
            "BinaryReader: tentative de lecture au-delà des données"
        );
    }
}

const uint8_t* BinaryReader::Data() const
{
    return m_ownsData ? m_data.data() : m_dataPtr;
}

size_t BinaryReader::Size() const
{
    return m_ownsData ? m_data.size() : m_dataSize;
}

uint8_t BinaryReader::ReadUInt8()
{
    CheckBounds(1);
    return Data()[m_pos++];
}

int8_t BinaryReader::ReadInt8()
{
    return static_cast<int8_t>(ReadUInt8());
}

uint16_t BinaryReader::ReadUInt16()
{
    CheckBounds(2);
    uint16_t value;
    std::memcpy(&value, Data() + m_pos, sizeof(uint16_t));
    m_pos += 2;
    return value;
}

int16_t BinaryReader::ReadInt16()
{
    return static_cast<int16_t>(ReadUInt16());
}

uint32_t BinaryReader::ReadUInt32()
{
    CheckBounds(4);
    uint32_t value;
    std::memcpy(&value, Data() + m_pos, sizeof(uint32_t));
    m_pos += 4;
    return value;
}

int32_t BinaryReader::ReadInt32()
{
    return static_cast<int32_t>(ReadUInt32());
}

uint64_t BinaryReader::ReadUInt64()
{
    CheckBounds(8);
    uint64_t value;
    std::memcpy(&value, Data() + m_pos, sizeof(uint64_t));
    m_pos += 8;
    return value;
}

int64_t BinaryReader::ReadInt64()
{
    return static_cast<int64_t>(ReadUInt64());
}

float BinaryReader::ReadFloat()
{
    CheckBounds(4);
    float value;
    std::memcpy(&value, Data() + m_pos, sizeof(float));
    m_pos += 4;
    return value;
}

double BinaryReader::ReadDouble()
{
    CheckBounds(8);
    double value;
    std::memcpy(&value, Data() + m_pos, sizeof(double));
    m_pos += 8;
    return value;
}

glm::vec2 BinaryReader::ReadVec2()
{
    return glm::vec2(ReadFloat(), ReadFloat());
}

glm::vec3 BinaryReader::ReadVec3()
{
    return glm::vec3(ReadFloat(), ReadFloat(), ReadFloat());
}

glm::vec4 BinaryReader::ReadVec4()
{
    return glm::vec4(ReadFloat(), ReadFloat(), ReadFloat(), ReadFloat());
}

glm::mat4 BinaryReader::ReadMat4()
{
    glm::mat4 m;
    for (int col = 0; col < 4; ++col) {
        for (int row = 0; row < 4; ++row) {
            m[col][row] = ReadFloat();
        }
    }
    return m;
}

std::string BinaryReader::ReadString(size_t length)
{
    CheckBounds(length);
    std::string str(reinterpret_cast<const char*>(Data() + m_pos), length);
    m_pos += length;
    
    // Retirer les caractères nuls finaux
    size_t nullPos = str.find('\0');
    if (nullPos != std::string::npos) {
        str.resize(nullPos);
    }
    
    return str;
}

std::string BinaryReader::ReadLengthPrefixedString()
{
    uint16_t length = ReadUInt16();
    return ReadString(length);
}

std::string BinaryReader::ReadNullTerminatedString()
{
    std::string result;
    while (!Eof()) {
        char c = static_cast<char>(ReadUInt8());
        if (c == '\0') break;
        result += c;
    }
    return result;
}

void BinaryReader::Read(void* dest, size_t size)
{
    CheckBounds(size);
    std::memcpy(dest, Data() + m_pos, size);
    m_pos += size;
}

std::vector<uint8_t> BinaryReader::ReadBytes(size_t count)
{
    CheckBounds(count);
    std::vector<uint8_t> result(Data() + m_pos, Data() + m_pos + count);
    m_pos += count;
    return result;
}

size_t BinaryReader::Position() const
{
    return m_pos;
}

void BinaryReader::Seek(size_t pos)
{
    if (pos > Size()) {
        throw std::out_of_range("BinaryReader: position invalide");
    }
    m_pos = pos;
}

void BinaryReader::Skip(size_t bytes)
{
    CheckBounds(bytes);
    m_pos += bytes;
}

bool BinaryReader::Eof() const
{
    return m_pos >= Size();
}

size_t BinaryReader::Remaining() const
{
    return Size() - m_pos;
}

} // namespace ModelMigrator

