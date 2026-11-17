package com.btvnews.platform.identity;

import com.btvnews.platform.shared.exception.GlobalExceptionHandler;
import com.btvnews.platform.shared.security.CustomUserDetails;
import com.btvnews.platform.shared.security.JwtAuthenticationFilter;
import com.btvnews.platform.shared.security.JwtService;
import com.btvnews.platform.shared.security.SecurityConfig;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
        controllers = AuthController.class,
        excludeFilters = @ComponentScan.Filter(
                type = FilterType.ASSIGNABLE_TYPE,
                classes = {SecurityConfig.class, JwtAuthenticationFilter.class}
        )
)
@Import(GlobalExceptionHandler.class)
@AutoConfigureMockMvc(addFilters = false)
class AuthControllerTest {


    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private AuthenticationManager authenticationManager;

    @MockBean
    private JwtService jwtService;

    @MockBean
    private UserRepository userRepository;

    @MockBean
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Test
    @DisplayName("POST /api/v1/auth/login - valid credentials returns token and user details")
    void shouldLoginSuccessfully() throws Exception {
        UUID publicId = UUID.randomUUID();
        CustomUserDetails userDetails = new CustomUserDetails(
                1L, publicId, "reporter@btvnews.com", "Ravi Kumar", "ROLE_REPORTER", 1L, "hashedPassword"
        );

        Authentication auth = mock(Authentication.class);
        when(auth.getPrincipal()).thenReturn(userDetails);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenReturn(auth);
        when(jwtService.generateToken(userDetails)).thenReturn("mocked.jwt.token");

        LoginRequest request = new LoginRequest("reporter@btvnews.com", "Reporter@123");

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("mocked.jwt.token"))
                .andExpect(jsonPath("$.email").value("reporter@btvnews.com"))
                .andExpect(jsonPath("$.fullName").value("Ravi Kumar"))
                .andExpect(jsonPath("$.role").value("ROLE_REPORTER"))
                .andExpect(jsonPath("$.assignedLocalityId").value(1));
    }

    @Test
    @DisplayName("POST /api/v1/auth/login - blank fields returns 400 validation error")
    void shouldRejectBlankCredentials() throws Exception {
        LoginRequest request = new LoginRequest("", "");

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.password").exists());
    }

    @Test
    @DisplayName("POST /api/v1/auth/register - valid request registers user and returns token")
    void shouldRegisterSuccessfully() throws Exception {
        when(userRepository.findByEmail("newuser@btvnews.com")).thenReturn(java.util.Optional.empty());
        when(passwordEncoder.encode("Password@123")).thenReturn("encodedPassword");

        User savedUser = new User();
        savedUser.setId(10L);
        savedUser.setPublicId(UUID.randomUUID());
        savedUser.setEmail("newuser@btvnews.com");
        savedUser.setFullName("New User");
        savedUser.setRole("ROLE_USER");
        savedUser.setAssignedLocalityId(1L);
        savedUser.setPasswordHash("encodedPassword");
        savedUser.setActive(true);
        savedUser.setCreatedAt(java.time.Instant.now());
        savedUser.setUpdatedAt(java.time.Instant.now());

        when(userRepository.save(any(User.class))).thenReturn(savedUser);
        when(jwtService.generateToken(any())).thenReturn("new.jwt.token");

        RegisterRequest request = new RegisterRequest("New User", "newuser@btvnews.com", "Password@123", 1L);

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").value("new.jwt.token"))
                .andExpect(jsonPath("$.email").value("newuser@btvnews.com"))
                .andExpect(jsonPath("$.role").value("ROLE_USER"));
    }
}
