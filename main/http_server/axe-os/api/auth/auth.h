#pragma once
#include "esp_err.h"
#include <stdbool.h>

bool auth_is_initialized(void);
esp_err_t auth_set_password(const char *password);
bool auth_check_password(const char *password);
void auth_reset(void);
