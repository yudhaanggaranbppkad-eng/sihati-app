/**
 * Configuration File
 * 
 * PENTING: Ganti API_URL dan API_KEY dengan nilai yang sebenarnya
 */

const CONFIG = {
    // URL Google Apps Script Web App
    // Format: https://script.google.com/macros/s/{DEPLOYMENT_ID}/exec
    API_URL: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID_HERE/exec',
    
    // API Key - HARUS SAMA dengan yang di Script Properties
    // ⚠️ PERHATIAN: Key ini akan terlihat di source code browser!
    // Untuk production, gunakan OAuth atau Cloudflare Worker proxy
    API_KEY: 'YOUR_API_KEY_HERE',
    
    // Optional: timeout in milliseconds
    TIMEOUT: 30000,
    
    // Optional: retry config
    RETRY_ATTEMPTS: 2,
    RETRY_DELAY: 1000
};

/**
 * CATATAN KEAMANAN:
 * 
 * API_KEY yang disimpan di sini akan terlihat oleh siapapun yang membuka
 * source code halaman web. Ini adalah trade-off untuk MVP/prototype.
 * 
 * UNTUK PRODUCTION, GUNAKAN SALAH SATU DARI:
 * 
 * 1. OAuth Google Identity
 *    - User login dengan Google Account
 *    - Apps Script verify Session.getActiveUser()
 *    - Hanya @domainanda.go.id yang bisa akses
 * 
 * 2. Cloudflare Worker Proxy
 *    - Frontend → Worker (dengan auth) → Apps Script
 *    - API key hanya di Worker, tidak sampai frontend
 * 
 * 3. Firebase Auth + Cloud Functions
 *    - User authenticate via Firebase
 *    - Cloud Function inject API key
 * 
 * Untuk implementasi sekarang (MVP), pastikan:
 * - Apps Script Web App di-deploy dengan "Execute as: Me"
 * - "Who has access": Anyone with the link (atau Anyone at [domain])
 * - Monitor usage dan ganti key jika disalahgunakan
 */
