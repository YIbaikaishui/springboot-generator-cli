import path from 'path';
import { logFileCreated, writeFile } from '../utils/file.js';
import type { ProjectPresetContext } from './types.js';

export function applyTeamAuthCorePreset(context: ProjectPresetContext): void {
  writePackageFile(
    context,
    'common.api',
    'ApiResponse.java',
    `package ${context.packageName}.common.api;

public record ApiResponse<T>(boolean success, T data, String message) {

  public static <T> ApiResponse<T> success(T data) {
    return new ApiResponse<>(true, data, "OK");
  }

  public static <T> ApiResponse<T> failure(String message) {
    return new ApiResponse<>(false, null, message);
  }
}
`
  );

  writePackageFile(
    context,
    'common.error',
    'BusinessException.java',
    `package ${context.packageName}.common.error;

public class BusinessException extends RuntimeException {

  private final String errorCode;

  public BusinessException(String errorCode, String message) {
    super(message);
    this.errorCode = errorCode;
  }

  public String getErrorCode() {
    return errorCode;
  }
}
`
  );

  writePackageFile(
    context,
    'common.error',
    'GlobalExceptionHandler.java',
    `package ${context.packageName}.common.error;

import ${context.packageName}.common.api.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(BusinessException.class)
  public ResponseEntity<ApiResponse<Void>> handleBusinessException(BusinessException exception) {
    return ResponseEntity.badRequest().body(ApiResponse.failure(exception.getMessage()));
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ApiResponse<Void>> handleValidationException(
    MethodArgumentNotValidException exception
  ) {
    String message = exception.getBindingResult().getFieldErrors().stream()
      .map(FieldError::getDefaultMessage)
      .collect(Collectors.joining(", "));
    return ResponseEntity.badRequest().body(ApiResponse.failure(message));
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ApiResponse<Void>> handleGenericException(Exception exception) {
    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
      .body(ApiResponse.failure("Internal server error"));
  }
}
`
  );

  writePackageFile(
    context,
    'common.config',
    'JpaAuditConfig.java',
    `package ${context.packageName}.common.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@Configuration
@EnableJpaAuditing
public class JpaAuditConfig {
}
`
  );

  writePackageFile(
    context,
    'common.web',
    'RequestLoggingFilter.java',
    `package ${context.packageName}.common.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class RequestLoggingFilter extends OncePerRequestFilter {

  private static final Logger log = LoggerFactory.getLogger(RequestLoggingFilter.class);

  @Override
  protected void doFilterInternal(
    HttpServletRequest request,
    HttpServletResponse response,
    FilterChain filterChain
  ) throws ServletException, IOException {
    long startedAt = System.currentTimeMillis();
    filterChain.doFilter(request, response);
    long durationMs = System.currentTimeMillis() - startedAt;
    log.info("{} {} -> {} ({} ms)", request.getMethod(), request.getRequestURI(), response.getStatus(), durationMs);
  }
}
`
  );

  writePackageFile(
    context,
    'common.security',
    'SecurityConfig.java',
    `package ${context.packageName}.common.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

  @Bean
  public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    http
      .csrf(csrf -> csrf.disable())
      .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
      .authorizeHttpRequests(auth -> auth
        .requestMatchers("/api/health", "/api/auth/login", "/v3/api-docs/**", "/swagger-ui/**").permitAll()
        .anyRequest().authenticated()
      )
      .httpBasic(Customizer.withDefaults());

    return http.build();
  }
}
`
  );

  writePackageFile(
    context,
    'auth.api',
    'LoginRequest.java',
    `package ${context.packageName}.auth.api;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
  @NotBlank(message = "username is required")
  String username,
  @NotBlank(message = "password is required")
  String password
) {
}
`
  );

  writePackageFile(
    context,
    'auth.api',
    'LoginResponse.java',
    `package ${context.packageName}.auth.api;

public record LoginResponse(
  String accessToken,
  String tokenType
) {
}
`
  );

  writePackageFile(
    context,
    'auth.api',
    'AuthController.java',
    `package ${context.packageName}.auth.api;

import ${context.packageName}.common.api.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

  @PostMapping("/login")
  public ResponseEntity<ApiResponse<LoginResponse>> login(
    @Valid @RequestBody LoginRequest request
  ) {
    LoginResponse response = new LoginResponse(request.username() + "-token", "Bearer");
    return ResponseEntity.ok(ApiResponse.success(response));
  }
}
`
  );
}

function writePackageFile(
  context: ProjectPresetContext,
  packageSuffix: string,
  fileName: string,
  content: string
): void {
  const outputDir = path.join(context.mainJavaPath, ...packageSuffix.split('.'));
  const filePath = path.join(outputDir, fileName);

  writeFile(filePath, content);
  logFileCreated(
    `src/main/java/${context.packagePath}/${packageSuffix.replace(/\./g, '/')}/${fileName}`
  );
}
