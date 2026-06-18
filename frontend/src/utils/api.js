const API_BASE =   import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE}${endpoint}`;
  
  // Configure default headers
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  const config = {
    ...options,
    headers,
    credentials: 'include' // Crucial for JWT stored in HttpOnly cookies
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, config);
    const textData = await response.text();
    let data;
    try {
      data = textData ? JSON.parse(textData) : {};
    } catch (e) {
      data = { message: textData };
    }

    if (!response.ok) {
      // Return custom structured validation errors if they exist
      const error = new Error(data.message || 'Something went wrong');
      error.status = response.status;
      error.errors = data.errors || null;
      throw error;
    }

    return data;
  } catch (error) {
    console.error(`API Call failed: ${url}`, error);
    throw error;
  }
};
