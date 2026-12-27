package com.bagato220.stats;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class StatsServiceApplicationTests {

    @Autowired
    private TestRestTemplate restTemplate;

    @Test
    void healthEndpointReturnsOk() {
        @SuppressWarnings("unchecked")
        Map<String, String> body = restTemplate.getForObject("/health", Map.class);
        assertNotNull(body);
        assertEquals("ok", body.get("status"));
    }

    @Test
    void statsEndpointReturnsServiceInfo() {
        @SuppressWarnings("unchecked")
        Map<String, Object> body = restTemplate.getForObject("/stats", Map.class);
        assertNotNull(body);
        assertEquals("stats-service", body.get("service"));
    }
}
