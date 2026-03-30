#include "auth.h"

#include "mbedtls/sha256.h"
#include "nvs.h"
#include "nvs_flash.h"

#include <ctype.h>
#include <string.h>

#include "esp_random.h"

#define NVS_NAMESPACE "auth"
#define KEY_USERNAME "username"
#define KEY_PASSWORD_HASH "pwd_hash"
#define HASH_SIZE 32

static char g_session_token[AUTH_SESSION_TOKEN_LEN + 1] = {0};

static void sha256(const char *input, uint8_t output[HASH_SIZE])
{
    mbedtls_sha256_context ctx;
    mbedtls_sha256_init(&ctx);
    mbedtls_sha256_starts(&ctx, 0);
    mbedtls_sha256_update(&ctx, (const unsigned char *)input, strlen(input));
    mbedtls_sha256_finish(&ctx, output);
    mbedtls_sha256_free(&ctx);
}

static void bytes_to_hex(const uint8_t *input, size_t input_len, char *output, size_t output_len)
{
    static const char *hex = "0123456789abcdef";
    size_t required_len = (input_len * 2) + 1;
    if (output_len < required_len) {
        if (output_len > 0) {
            output[0] = '\0';
        }
        return;
    }

    for (size_t i = 0; i < input_len; i++) {
        output[(i * 2)] = hex[(input[i] >> 4) & 0x0F];
        output[(i * 2) + 1] = hex[input[i] & 0x0F];
    }
    output[input_len * 2] = '\0';
}

bool auth_is_valid_username(const char *username)
{
    if (username == NULL) {
        return false;
    }

    size_t len = strlen(username);
    if (len < 3 || len > AUTH_USERNAME_MAX_LEN) {
        return false;
    }

    for (size_t i = 0; i < len; i++) {
        unsigned char c = (unsigned char)username[i];
        if (!(isalnum(c) || c == '_' || c == '-' || c == '.')) {
            return false;
        }
    }

    return true;
}

bool auth_is_valid_password(const char *password)
{
    if (password == NULL) {
        return false;
    }

    size_t len = strlen(password);
    if (len < 8) {
        return false;
    }

    bool has_alpha = false;
    bool has_digit = false;
    bool has_special = false;

    for (size_t i = 0; i < len; i++) {
        unsigned char c = (unsigned char)password[i];
        if (isspace(c) || !isprint(c)) {
            return false;
        }
        if (isalpha(c)) {
            has_alpha = true;
        } else if (isdigit(c)) {
            has_digit = true;
        } else {
            has_special = true;
        }
    }

    return has_alpha && has_digit && has_special;
}

bool auth_is_initialized(void)
{
    nvs_handle_t handle;
    if (nvs_open(NVS_NAMESPACE, NVS_READONLY, &handle) != ESP_OK) {
        return false;
    }

    size_t user_size = 0;
    size_t hash_size = HASH_SIZE;
    uint8_t tmp[HASH_SIZE];

    esp_err_t user_err = nvs_get_str(handle, KEY_USERNAME, NULL, &user_size);
    esp_err_t hash_err = nvs_get_blob(handle, KEY_PASSWORD_HASH, tmp, &hash_size);
    nvs_close(handle);

    return user_err == ESP_OK && user_size > 1 && hash_err == ESP_OK && hash_size == HASH_SIZE;
}

esp_err_t auth_get_username(char *buffer, size_t buffer_len)
{
    if (buffer == NULL || buffer_len == 0) {
        return ESP_ERR_INVALID_ARG;
    }

    nvs_handle_t handle;
    esp_err_t err = nvs_open(NVS_NAMESPACE, NVS_READONLY, &handle);
    if (err != ESP_OK) {
        return err;
    }

    err = nvs_get_str(handle, KEY_USERNAME, buffer, &buffer_len);
    nvs_close(handle);
    return err;
}

esp_err_t auth_bootstrap(const char *username, const char *password)
{
    if (auth_is_initialized()) {
        return ESP_ERR_INVALID_STATE;
    }
    if (!auth_is_valid_username(username) || !auth_is_valid_password(password)) {
        return ESP_ERR_INVALID_ARG;
    }

    nvs_handle_t handle;
    esp_err_t err = nvs_open(NVS_NAMESPACE, NVS_READWRITE, &handle);
    if (err != ESP_OK) {
        return err;
    }

    uint8_t hash[HASH_SIZE];
    sha256(password, hash);

    err = nvs_set_str(handle, KEY_USERNAME, username);
    if (err == ESP_OK) {
        err = nvs_set_blob(handle, KEY_PASSWORD_HASH, hash, HASH_SIZE);
    }
    if (err == ESP_OK) {
        err = nvs_commit(handle);
    }

    nvs_close(handle);
    return err;
}

bool auth_check_credentials(const char *username, const char *password)
{
    if (username == NULL || password == NULL) {
        return false;
    }

    nvs_handle_t handle;
    if (nvs_open(NVS_NAMESPACE, NVS_READONLY, &handle) != ESP_OK) {
        return false;
    }

    char stored_username[AUTH_USERNAME_MAX_LEN + 1] = {0};
    size_t username_size = sizeof(stored_username);
    uint8_t stored_hash[HASH_SIZE];
    size_t hash_size = HASH_SIZE;

    esp_err_t user_err = nvs_get_str(handle, KEY_USERNAME, stored_username, &username_size);
    esp_err_t hash_err = nvs_get_blob(handle, KEY_PASSWORD_HASH, stored_hash, &hash_size);
    nvs_close(handle);

    if (user_err != ESP_OK || hash_err != ESP_OK || hash_size != HASH_SIZE) {
        return false;
    }

    if (strcmp(stored_username, username) != 0) {
        return false;
    }

    uint8_t input_hash[HASH_SIZE];
    sha256(password, input_hash);

    return memcmp(stored_hash, input_hash, HASH_SIZE) == 0;
}

void auth_reset(void)
{
    nvs_handle_t handle;
    if (nvs_open(NVS_NAMESPACE, NVS_READWRITE, &handle) == ESP_OK) {
        nvs_erase_key(handle, KEY_USERNAME);
        nvs_erase_key(handle, KEY_PASSWORD_HASH);
        nvs_commit(handle);
        nvs_close(handle);
    }
    auth_clear_session();
}

void auth_clear_session(void)
{
    memset(g_session_token, 0, sizeof(g_session_token));
}

esp_err_t auth_create_session(char *buffer, size_t buffer_len)
{
    uint8_t random_bytes[AUTH_SESSION_TOKEN_LEN / 2];
    esp_fill_random(random_bytes, sizeof(random_bytes));
    bytes_to_hex(random_bytes, sizeof(random_bytes), g_session_token, sizeof(g_session_token));

    if (g_session_token[0] == '\0') {
        return ESP_FAIL;
    }

    if (buffer != NULL && buffer_len > 0) {
        if (buffer_len < sizeof(g_session_token)) {
            return ESP_ERR_INVALID_SIZE;
        }
        strlcpy(buffer, g_session_token, buffer_len);
    }

    return ESP_OK;
}

bool auth_session_is_valid(const char *token)
{
    if (token == NULL || token[0] == '\0' || g_session_token[0] == '\0') {
        return false;
    }
    return strcmp(token, g_session_token) == 0;
}
