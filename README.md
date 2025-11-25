# Hybrid encryption POC

<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

## Description

A production-ready **Hybrid Encryption Service** built with NestJS, implementing a secure encryption/decryption workflow using AES-256 symmetric encryption, RSA asymmetric key management, HMAC integrity verification, and gzip compression. The service follows clean architecture principles with hexagonal architecture patterns (ports and adapters).

### Key Features

- **Hybrid Encryption**: AES-256-CBC for data encryption + RSA for key encryption.
- **Integrity Verification**: HMAC-SHA256 for tamper detection.
- **Compression**: Gzip compression for payload size optimization.
- **Clean Architecture**: Domain-driven design with clear separation of concerns.
- **Type Safety**: Full TypeScript implementation with strict typing.
- **Dependency Injection**: NestJS DI container for testability and maintainability.

## Project setup

```bash
$ yarn install
```

## Dependencies & Libraries

This project uses carefully selected dependencies to ensure security, performance, and maintainability:

### Core Framework

- **@nestjs/core** & **@nestjs/common** (^11.0.1) - NestJS framework for building scalable server-side applications.
- **@nestjs/platform-express** (^11.0.1) - Express platform adapter for HTTP handling.
- **@nestjs/config** (^4.0.2) - Configuration management with environment validation.

### Validation & Transformation

- **class-validator** (^0.14.2) - Decorator-based validation for DTOs.
- **class-transformer** (^0.5.1) - Object transformation and serialization.

### Cryptography (Node.js Built-in)

This service relies on Node.js native `crypto` module for:

- **AES-256-CBC** encryption/decryption.
- **RSA-OAEP** asymmetric key encryption.
- **HMAC-SHA256** message authentication.
- **Gzip** compression via native `zlib`.

### Development

- **TypeScript** (^5.7.3) - Type-safe JavaScript with ES2023 features.
- **ESLint** (^9.18.0) + **Prettier** (^3.4.2) - Code quality and formatting.
- **Jest** (^30.0.0) + **Supertest** (^7.0.0) - Testing framework with HTTP assertions.

## Compile and run the project

```bash
# development
$ yarn run start

# watch mode
$ yarn run start:dev

# production mode
$ yarn run start:prod
```

## Run tests

```bash
# unit tests
$ yarn run test

# e2e tests
$ yarn run test:e2e

# test coverage
$ yarn run test:cov
```

## API Usage

### Encrypt Endpoint

**POST** `/v1/api/encrypt`

```bash
curl --location --request POST 'http://localhost:3000/v1/api/encrypt' \
--header 'Content-Type: application/json' \
--data '{
  "message": "this is my secret message...",
  "timestamp": "2025-11-22T00:06:28.193Z",
  "token": "abc123"
}'
```

**Response**: Compressed encrypted payload (base64-encoded gzip containing JSON with `d`, `k`, `i`, `h` fields).

### Decrypt Endpoint

**POST** `/v1/api/decrypt`

```bash
curl --location --request POST 'http://localhost:3000/v1/api/decrypt' \
--header 'Content-Type: application/json' \
--data '{"token":"<compressed-payload-from-encrypt>"}'
```

**Response**: Original application/json (if HMAC verification passes).
**Error Response** (401): Integrity check failure if payload was tampered with.

## Workflow

### Encryption Process

1. **AES Encryption**: Generate random AES-256 key and IV, encrypt plaintext data.
2. **RSA Key Encryption**: Encrypt the AES key with RSA public key.
3. **HMAC Signing**: Generate HMAC of `ciphertext + encrypted_key + iv` for integrity.
4. **JSON Packaging**: Bundle as `{d: ciphertext, k: encrypted_key, i: iv, h: hmac}`.
5. **Compression**: Gzip the JSON payload for transmission.

### Decryption Process

1. **Decompression**: Unzip the payload to retrieve JSON structure.
2. **Parse Structure**: Extract `d`, `k`, `i`, `h` fields.
3. **RSA Key Decryption**: Decrypt the AES key using RSA private key.
4. **HMAC Verification**: Verify integrity by recalculating HMAC.
5. **AES Decryption**: If valid, decrypt ciphertext with AES key and IV.
6. **Return Plaintext**: Original message returned to client.

## Stay in touch

- Author: José Duque
- Website - [https://www.duquejo.com](https://www.duquejo.com)
- GitHub - [https://github.com/duquejo](https://github.com/duquejo)
- LinkedIn - [https://linkedin.com/in/duquejo](https://linkedin.com/in/duquejo)
- Twitter/X - [@duquejo](https://twitter.com/duquejo)

## Architecture diagram

```mermaid
flowchart TB
    %% ====== STYLE DEFINITIONS ======
    %% Style definitions (simplified: removed font-size to avoid parser issues)
    classDef layer fill:#0d1117,stroke:#333,stroke-width:1px,color:#fff;
    classDef module fill:#1e3a8a,stroke:#1e3a8a,color:#fff;
    classDef service fill:#2563eb,stroke:#1e3a8a,color:#fff;
    classDef provider fill:#9333ea,stroke:#6d28d9,color:#fff;
    classDef usecase fill:#0284c7,stroke:#0369a1,color:#fff;
    classDef dto fill:#065f46,stroke:#064e3b,color:#fff;
    classDef port fill:#7c3aed,stroke:#5b21b6,color:#fff;
    classDef util fill:#475569,stroke:#334155,color:#fff;
    classDef exception fill:#dc2626,stroke:#7f1d1d,color:#fff;

    %% ====== ROOT MODULE ======
    subgraph RootModule[AppModule]
        AppModule[app.module.ts]
    end
    class AppModule module

    %% ====== INFRASTRUCTURE ======
    subgraph Infrastructure
        HTTPController[http.controller.ts]
        subgraph Providers
            CompressionProvider[compression.provider.ts]
            EncryptionProvider[encryption.provider.ts]
            ServiceProvider[service.provider.ts]
        end
        subgraph Compression
            GzipStrategy[gzip-compression.strategy.ts]
        end
        subgraph Encryption
            AESService[aes-encryptor.service.ts]
            HMACService[hmac-generator.service.ts]
            RSAKeyManager[rsa-key-manager.service.ts]
        end
        subgraph Utilities
            EnvValidator[env.validator.ts]
            StringUtils[stringUtils.ts]
            DecryptException[DecryptException.ts]
        end
    end
    class HTTPController service
    class CompressionProvider,EncryptionProvider,ServiceProvider provider
    class GzipStrategy util
    class AESService,HMACService,RSAKeyManager service
    class EnvValidator,StringUtils util
    class DecryptException exception

    %% ====== APPLICATION ======
    subgraph Application
        EncryptionFacade[encryption.facade.ts]
        UseCaseEncrypt[encrypt-data.use-case.ts]
        UseCaseDecrypt[decrypt-data.use-case.ts]
    end
    class EncryptionFacade service
    class UseCaseEncrypt,UseCaseDecrypt usecase

    %% ====== DOMAIN ======
    subgraph Domain
        subgraph DTOs
            DTOEncryptedPayload[encrypted-payload.dto.ts]
            DTODecryptPayload[decrypt-payload.dto.ts]
            DTOEncryptedData[encrypted-data.dto.ts]
        end
        IEncryptUseCase[encrypt-use-case.interface.ts]
        IDecryptUseCase[decrypt-use-case.interface.ts]
        ICompressionService[compression-service.interface.ts]
        IEncryptionService[encryption-service.interface.ts]
    end
    class DTOEncryptedPayload,DTODecryptPayload,DTOEncryptedData dto
    class IEncryptUseCase,IDecryptUseCase,ICompressionService,IEncryptionService port

    %% ====== FLOWS ======
    HTTPController --> EncryptionFacade
    EncryptionFacade --> UseCaseEncrypt
    EncryptionFacade --> UseCaseDecrypt

    UseCaseEncrypt --> DTOEncryptedPayload
    UseCaseDecrypt --> DTODecryptPayload
    DTOEncryptedPayload --> DTOEncryptedData
    DTODecryptPayload --> DTOEncryptedData

    UseCaseEncrypt --> IEncryptionService
    UseCaseDecrypt --> IEncryptionService
    UseCaseEncrypt --> ICompressionService
    UseCaseDecrypt --> ICompressionService

    ICompressionService <-- CompressionProvider
    CompressionProvider --> GzipStrategy

    IEncryptionService <-- EncryptionProvider
    EncryptionProvider --> AESService
    EncryptionProvider --> HMACService
    EncryptionProvider --> RSAKeyManager

    ServiceProvider --> EncryptionFacade
    AESService --> StringUtils
    HMACService --> StringUtils
    RSAKeyManager --> EnvValidator
    UseCaseDecrypt --> DecryptException

    AppModule --> Infrastructure
    AppModule --> Application
    AppModule --> Domain
    Infrastructure --> HTTPController

    %% ====== LEGEND (minimal) ======
    classDef legend fill:#f8fafc,stroke:#cbd5e1,color:#334155,font-size:11px,font-weight:normal;
    Legend1[Layer Colors: module / service / provider / usecase / dto / port / util / exception]
    class Legend1 legend
```

## Sequence diagrams

### Encrypt flow

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant Controller as HTTPController
    participant Facade as EncryptionFacade
    participant UCEnc as UseCaseEncrypt
    participant Gzip as GzipStrategy
    participant AES as AESService
    participant RSA as RSAKeyManager
    participant HMAC as HMACService

    Client->>Controller: POST /encrypt (plaintext + meta)
    Controller->>Facade: encrypt(dto)
    Facade->>UCEnc: execute(dto)
    note right of UCEnc: Dependencies injected (AES, HMAC, RSA, Compression)
    UCEnc->>AES: generateKey()
    AES-->>UCEnc: aesKey
    UCEnc->>AES: generateIv()
    AES-->>UCEnc: iv
    UCEnc->>AES: encrypt(data, aesKey, iv)
    AES-->>UCEnc: ciphertext
    UCEnc->>RSA: encryptKey(aesKey)
    RSA-->>UCEnc: encryptedAesKey
    note right of UCEnc: hmacMessage = ciphertext + encryptedKey + iv
    UCEnc->>HMAC: generate(aesKey, hmacMessage)
    HMAC-->>UCEnc: hmac
    note right of UCEnc: Build JSON: {d, k, i, h}
    UCEnc->>Gzip: compress(JSON)
    Gzip-->>UCEnc: compressedPayload
    UCEnc-->>Facade: compressed encrypted payload
    Facade-->>Controller: response
    Controller-->>Client: 201 encrypted payload
```

### Decrypt flow

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant Controller as HTTPController
    participant Facade as EncryptionFacade
    participant UCDec as UseCaseDecrypt
    participant Gzip as GzipStrategy
    participant HMAC as HMACService
    participant RSA as RSAKeyManager
    participant AES as AESService

    Client->>Controller: POST /decrypt (compressed payload)
    Controller->>Facade: decrypt(dto)
    Facade->>UCDec: execute(dto)
    note right of UCDec: Dependencies injected (AES, HMAC, RSA, Compression)
    UCDec->>Gzip: decompress(payload)
    Gzip-->>UCDec: JSON string
    note right of UCDec: Parse JSON: {d, k, i, h}
    UCDec->>RSA: decryptKey(encryptedAesKey)
    RSA-->>UCDec: aesKey
    note right of UCDec: hmacMessage = d + k + i
    UCDec->>HMAC: verify(aesKey, hmacMessage, h)
    HMAC-->>UCDec: result
    alt HMAC valid
        UCDec->>AES: decrypt(ciphertext, aesKey, iv)
        AES-->>UCDec: plaintext
        UCDec-->>Facade: plaintext
        Facade-->>Controller: response
        Controller-->>Client: 201 application/json
    else HMAC invalid
        UCDec-->>Facade: throw DecryptException
        Facade-->>Controller: propagate error
        Controller-->>Client: 500 InternalServerError
    end
```
