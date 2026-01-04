// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  TIMEOUT: parseInt(import.meta.env.VITE_API_TIMEOUT || '30000'),
  API_KEY: import.meta.env.VITE_API_KEY,
  ENDPOINTS: {
    UPLOAD: '/upload',
    GENERATE: '/generate',
    GENERATE_STATIC: '/generate/static',
    FILES: '/api/files',
    DOWNLOAD: '/api/download',
  }
};

// File Upload Configuration
export const FILE_CONFIG = {
  MAX_SIZE: parseInt(import.meta.env.VITE_MAX_FILE_SIZE || '10485760'), // 10MB
  ALLOWED_TYPES: (import.meta.env.VITE_ALLOWED_FILE_TYPES || 'pdf,jpg,jpeg,png').split(','),
  ALLOWED_MIME_TYPES: [
    'application/pdf',
    'image/jpeg',
    'image/jpg', 
    'image/png'
  ]
};

// Helper function to get full API URL
export const getApiUrl = (endpoint: string) => {
  const baseUrl = API_CONFIG.BASE_URL.replace(/\/$/, ''); // Remove trailing slash
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${baseUrl}${cleanEndpoint}`;
};

// Get authentication headers
export const getAuthHeaders = () => {
  const headers: Record<string, string> = {};
  
  if (API_CONFIG.API_KEY) {
    headers['X-API-Key'] = API_CONFIG.API_KEY;
  }
  
  return headers;
};

// Error handling for API responses
export const handleApiResponse = async (response: Response) => {
  if (!response.ok) {
    let errorMessage = `API Error: ${response.status}`;
    
    try {
      const errorData = await response.json();
      errorMessage = errorData.error || errorMessage;
      
      if (errorData.code === 'RATE_LIMIT_EXCEEDED') {
        throw new Error(`Rate limit exceeded. Try again in ${errorData.retryAfter} seconds.`);
      }
    } catch {
      const errorText = await response.text().catch(() => 'Unknown error');
      errorMessage = `${errorMessage} - ${errorText}`;
    }
    
    throw new Error(errorMessage);
  }
  return response.json();
};