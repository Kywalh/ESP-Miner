#pragma once

#include "esp_err.h"
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#define AUTH_USERNAME_MAX_LEN 32
#define AUTH_SESSION_TOKEN_LEN 64

bool auth_is_initialized(void);
esp_err_t auth_bootstrap(const char *username, const char *password);
bool auth_check_credentials(const char *username, const char *password);
bool auth_is_valid_username(const char *username);
bool auth_is_valid_password(const char *password);
esp_err_t auth_get_username(char *buffer, size_t buffer_len);
void auth_reset(void);

void auth_clear_session(void);
esp_err_t auth_create_session(char *buffer, size_t buffer_len);
bool auth_session_is_valid(const char *token);
