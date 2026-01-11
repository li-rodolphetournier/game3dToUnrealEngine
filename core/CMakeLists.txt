cmake_minimum_required(VERSION 3.20)
project(model_migrator_core VERSION 1.0.0 LANGUAGES CXX)

# ============================================================================
# Options de Build
# ============================================================================
option(BUILD_TESTS "Build tests" ON)
option(BUILD_PYTHON_BINDINGS "Build Python bindings" ON)
option(USE_DATASMITH "Use Datasmith SDK for UE5 export" OFF)

# ============================================================================
# Configuration C++
# ============================================================================
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# Export compile_commands.json pour les IDE
set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

# ============================================================================
# Warnings stricts
# ============================================================================
if(MSVC)
    add_compile_options(/W4 /WX /permissive-)
    add_compile_definitions(_CRT_SECURE_NO_WARNINGS)
else()
    add_compile_options(-Wall -Wextra -Wpedantic -Werror)
endif()

# ============================================================================
# Dépendances externes via FetchContent
# ============================================================================
include(FetchContent)

# GLM - Mathématiques 3D
FetchContent_Declare(
    glm
    GIT_REPOSITORY https://github.com/g-truc/glm
    GIT_TAG 1.0.1
)

# meshoptimizer - Optimisation mesh
FetchContent_Declare(
    meshoptimizer
    GIT_REPOSITORY https://github.com/zeux/meshoptimizer
    GIT_TAG v0.21
)

# spdlog - Logging
FetchContent_Declare(
    spdlog
    GIT_REPOSITORY https://github.com/gabime/spdlog
    GIT_TAG v1.13.0
)

# nlohmann/json - JSON
FetchContent_Declare(
    json
    GIT_REPOSITORY https://github.com/nlohmann/json
    GIT_TAG v3.11.3
)

# tinygltf - Export glTF
FetchContent_Declare(
    tinygltf
    GIT_REPOSITORY https://github.com/syoyo/tinygltf
    GIT_TAG v2.8.21
)

FetchContent_MakeAvailable(glm meshoptimizer spdlog json tinygltf)

# zlib - Compression
find_package(ZLIB REQUIRED)

# ============================================================================
# DirectXTex (Windows uniquement)
# ============================================================================
if(WIN32)
    FetchContent_Declare(
        DirectXTex
        GIT_REPOSITORY https://github.com/microsoft/DirectXTex
        GIT_TAG jan2024
    )
    FetchContent_MakeAvailable(DirectXTex)
endif()

# ============================================================================
# pybind11 (optionnel)
# ============================================================================
if(BUILD_PYTHON_BINDINGS)
    find_package(Python3 COMPONENTS Interpreter Development REQUIRED)
    FetchContent_Declare(
        pybind11
        GIT_REPOSITORY https://github.com/pybind/pybind11
        GIT_TAG v2.11.1
    )
    FetchContent_MakeAvailable(pybind11)
endif()

# ============================================================================
# Sources de la bibliothèque
# ============================================================================
set(CORE_SOURCES
    # Readers
    src/readers/common/BinaryReader.cpp
    src/readers/common/ArchiveReader.cpp
    src/readers/model01/Model01Reader.cpp
    src/readers/model01/VPKParser.cpp
    src/readers/model01/PFSParser.cpp
    src/readers/model01/TERParser.cpp
    src/readers/model01/MDLParser.cpp
    src/readers/model01/VNBParser.cpp
    
    # Processors
    src/processors/GeometryProcessor.cpp
    src/processors/TextureProcessor.cpp
    src/processors/SkeletonProcessor.cpp
    src/processors/MeshOptimizer.cpp
    
    # Exporters
    src/exporters/GLTFExporter.cpp
    src/exporters/FBXExporter.cpp
    src/exporters/UE5Exporter.cpp
)

set(CORE_HEADERS
    # Interfaces
    include/interfaces/IAssetReader.hpp
    include/interfaces/IAssetWriter.hpp
    include/interfaces/IProcessor.hpp
    
    # Types
    include/types/AssetTypes.hpp
    include/types/GeometryTypes.hpp
    include/types/TextureTypes.hpp
    
    # Processors
    include/processors/GeometryProcessor.hpp
    include/processors/TextureProcessor.hpp
    include/processors/SkeletonProcessor.hpp
    include/processors/MeshOptimizer.hpp
    
    # Exporters
    include/exporters/UE5Exporter.hpp
    include/exporters/FBXExporter.hpp
    include/exporters/GLTFExporter.hpp
    
    # Exceptions
    include/exceptions/Exceptions.hpp
)

# ============================================================================
# Bibliothèque principale
# ============================================================================
add_library(model_migrator_core STATIC ${CORE_SOURCES} ${CORE_HEADERS})

target_include_directories(model_migrator_core
    PUBLIC
        $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/include>
        $<INSTALL_INTERFACE:include>
    PRIVATE
        ${CMAKE_CURRENT_SOURCE_DIR}/src
)

target_link_libraries(model_migrator_core
    PUBLIC
        glm::glm
        meshoptimizer
        spdlog::spdlog
        nlohmann_json::nlohmann_json
        ZLIB::ZLIB
)

if(WIN32)
    target_link_libraries(model_migrator_core PUBLIC DirectXTex)
endif()

# ============================================================================
# Python Bindings
# ============================================================================
if(BUILD_PYTHON_BINDINGS)
    pybind11_add_module(model_migrator_core_py
        src/bindings/PyBindings.cpp
    )
    
    target_link_libraries(model_migrator_core_py PRIVATE model_migrator_core)
    
    # Renommer pour Python
    set_target_properties(model_migrator_core_py PROPERTIES
        OUTPUT_NAME "model_migrator_core"
    )
endif()

# ============================================================================
# Tests
# ============================================================================
if(BUILD_TESTS)
    enable_testing()
    
    FetchContent_Declare(
        googletest
        GIT_REPOSITORY https://github.com/google/googletest
        GIT_TAG v1.14.0
    )
    FetchContent_MakeAvailable(googletest)
    
    add_executable(core_tests
        tests/test_binary_reader.cpp
        tests/test_model01_reader.cpp
        tests/test_geometry_processor.cpp
        tests/test_mesh_optimizer.cpp
        tests/test_ue5_exporter.cpp
    )
    
    target_link_libraries(core_tests
        PRIVATE
            model_migrator_core
            GTest::gtest_main
    )
    
    include(GoogleTest)
    gtest_discover_tests(core_tests)
endif()

# ============================================================================
# Installation
# ============================================================================
install(TARGETS model_migrator_core
    EXPORT model_migrator_core-targets
    LIBRARY DESTINATION lib
    ARCHIVE DESTINATION lib
    RUNTIME DESTINATION bin
)

install(DIRECTORY include/
    DESTINATION include
)

# ============================================================================
# Résumé de la configuration
# ============================================================================
message(STATUS "")
message(STATUS "=== Model Migrator Core Configuration ===")
message(STATUS "  Version:          ${PROJECT_VERSION}")
message(STATUS "  C++ Standard:     ${CMAKE_CXX_STANDARD}")
message(STATUS "  Build Type:       ${CMAKE_BUILD_TYPE}")
message(STATUS "  Tests:            ${BUILD_TESTS}")
message(STATUS "  Python Bindings:  ${BUILD_PYTHON_BINDINGS}")
message(STATUS "  Datasmith SDK:    ${USE_DATASMITH}")
message(STATUS "==========================================")
message(STATUS "")

