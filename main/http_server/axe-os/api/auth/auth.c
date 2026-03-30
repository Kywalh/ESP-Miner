#include "auth.h"
#include "nvs.h"
#include "nvs_flash.h"
#include "mbedtls/sha256.h"
#include <string.h>

#define NVS_NAMESPACE "auth"
#define KEY_PASSWORD_HASH "pwd_hash"
#define HASH_SIZE 32

static void sha256(const char *input, uint8_t output[HASH_SIZE])
{
    mbedtls_sha256_context ctx;
    mbedtls_sha256_init(&ctx);
    mbedtls_sha256_starts(&ctx, 0);
    mbedtls_sha256_update(&ctx, (const unsigned char *)input, strlen(input));
    mbedtls_sha256_finish(&ctx, output);
    mbedtls_sha256_free(&ctx);
}

bool auth_is_initialized(void)
{
    nvs_handle_t handle;
    if (nvs_open(NVS_NAMESPACE, NVS_READONLY, &handle) != ESP_OK)
        return false;

    size_t size = HASH_SIZE;
    uint8_t tmp[HASH_SIZE];

    esp_err_t err = nvs_get_blob(handle, KEY_PASSWORD_HASH, tmp, &size);
    nvs_close(handle);

    return err == ESP_OK;
}

esp_err_t auth_set_password(const char *password)
{
    nvs_handle_t handle;
    if (nvs_open(NVS_NAMESPACE, NVS_READWRITE, &handle) != ESP_OK)
        return ESP_FAIL;

    uint8_t hash[HASH_SIZE];
    sha256(password, hash);

    esp_err_t err = nvs_set_blob(handle, KEY_PASSWORD_HASH, hash, HASH_SIZE);
    if (err == ESP_OK)
        nvs_commit(handle);

    nvs_close(handle);
    return err;
}

bool auth_check_password(const char *password)
{
    nvs_handle_t handle;
    if (nvs_open(NVS_NAMESPACE, NVS_READONLY, &handle) != ESP_OK)
        return false;

    uint8_t stored[HASH_SIZE];
    size_t size = HASH_SIZE;

    if (nvs_get_blob(handle, KEY_PASSWORD_HASH, stored, &size) != ESP_OK)
    {
        nvs_close(handle);
        return false;
    }

    nvs_close(handle);

    uint8_t input[HASH_SIZE];
    sha256(password, input);

    return memcmp(stored, input, HASH_SIZE) == 0;
}

void auth_reset(void)
{
    nvs_handle_t handle;
    if (nvs_open(NVS_NAMESPACE, NVS_READWRITE, &handle) == ESP_OK)
    {
        nvs_erase_key(handle, KEY_PASSWORD_HASH);
        nvs_commit(handle);
        nvs_close(handle);
    }
}
