package com.hemopharm.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
        // Dummy JWKS so the security auto-config can build a JwtDecoder (never called in tests).
        "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=https://example.com/.well-known/jwks.json"
})
class BackendApplicationTests {

    @Test
    void contextLoads() {
    }

}
