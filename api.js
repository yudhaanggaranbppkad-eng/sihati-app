/**
 * API Communication Module
 * Handles all HTTP requests to Google Apps Script backend
 */

/**
 * Make API call to backend
 * @param {string} action - API action name
 * @param {object} params - Query parameters (for GET)
 * @param {object} body - Request body (for POST)
 * @returns {Promise<object>} API response
 */
async function apiCall(action, params = {}, body = null) {
    try {
        // Add API key to request
        if (body) {
            body.apiKey = CONFIG.API_KEY;
        } else {
            params.apiKey = CONFIG.API_KEY;
        }

        // Build URL with query params
        const url = new URL(CONFIG.API_URL);
        
        // Always add action to params
        if (action && !params.action) {
            params.action = action;
        }

        Object.keys(params).forEach(key => {
            if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
                url.searchParams.append(key, params[key]);
            }
        });

        // Prepare fetch options
        const options = {
            method: body ? 'POST' : 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        // Make request with timeout
        const response = await fetchWithTimeout(url.toString(), options, CONFIG.TIMEOUT);

        // Parse JSON response
        const data = await response.json();

        // Log for debugging (remove in production)
        console.log('API Response:', data);

        return data;

    } catch (err) {
        console.error('API Error:', err);
        
        // Return error in standard format
        return {
            ok: false,
            message: err.message || 'Network error',
            errorCode: 'NETWORK_ERROR'
        };
    }
}

/**
 * Fetch with timeout
 */
async function fetchWithTimeout(url, options, timeout) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal
        });
        clearTimeout(id);
        return response;
    } catch (err) {
        clearTimeout(id);
        if (err.name === 'AbortError') {
            throw new Error('Request timeout');
        }
        throw err;
    }
}

/**
 * Ping API to check connection
 */
async function pingApi() {
    return await apiCall('ping');
}

/**
 * List kegiatan with filters
 */
async function listKegiatan(bulan, tahun, status = 'ALL') {
    return await apiCall('listKegiatan', { bulan, tahun, status });
}

/**
 * Get kegiatan detail
 */
async function getKegiatanDetail(kegiatanId) {
    return await apiCall('getKegiatanDetail', { kegiatanId });
}

/**
 * Create new kegiatan
 */
async function createKegiatan(payload) {
    return await apiCall('createKegiatan', {}, {
        action: 'createKegiatan',
        payload: payload
    });
}

/**
 * Update existing kegiatan
 */
async function updateKegiatan(payload) {
    return await apiCall('updateKegiatan', {}, {
        action: 'updateKegiatan',
        payload: payload
    });
}

/**
 * Cancel kegiatan (soft delete)
 */
async function cancelKegiatan(kegiatanId, alasan, cancelledBy) {
    return await apiCall('cancelKegiatan', {}, {
        action: 'cancelKegiatan',
        payload: {
            kegiatanId,
            alasan,
            cancelledBy
        }
    });
}

/**
 * Restore cancelled kegiatan (admin only)
 */
async function restoreKegiatan(kegiatanId, restoredBy) {
    return await apiCall('restoreKegiatan', {}, {
        action: 'restoreKegiatan',
        payload: {
            kegiatanId,
            restoredBy
        }
    });
}

/**
 * Get system configuration
 */
async function getConfig() {
    return await apiCall('getConfig');
}

/**
 * Handle API errors consistently
 */
function handleApiError(result) {
    if (!result.ok) {
        console.error('API Error:', result);
        
        switch (result.errorCode) {
            case 'UNAUTHORIZED':
                showToast('Akses ditolak. Periksa API key.', 'error');
                break;
            case 'BAD_REQUEST':
                showToast('Request tidak valid: ' + result.message, 'error');
                break;
            case 'NOT_FOUND':
                showToast('Data tidak ditemukan', 'error');
                break;
            case 'LIMIT_EXCEEDED':
                showToast('Limit frekuensi terlampaui: ' + result.message, 'error');
                break;
            case 'NETWORK_ERROR':
                showToast('Gagal terhubung ke server. Periksa koneksi.', 'error');
                break;
            default:
                showToast('Error: ' + result.message, 'error');
        }
        
        return false;
    }
    return true;
}
