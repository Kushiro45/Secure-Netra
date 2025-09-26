/**
 * A centralized API client for making authenticated requests to the backend.
 * This function automatically:
 * 1. Reads the API URL from your .env file.
 * 2. Gets the auth token from localStorage.
 * 3. Adds the 'Authorization: Bearer ...' header to every request.
 * 4. Sets the correct 'Content-Type' header.
 * 5. Handles different response types (JSON by default, or others like Blob).
 * 6. Throws a standardized error if the request fails.
 */

const API_URL = process.env.REACT_APP_API_URL;

const apiClient = async (endpoint, options = {}, responseType = "json") => {
  // Get the authentication token from where you stored it
  const token = localStorage.getItem("authToken");

  // Set up the default headers
  const headers = {
    "Content-Type": "application/json",
    ...options.headers, // Allow custom headers to be passed
  };

  // If a token exists, add it to the Authorization header
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  console.log("Attempting to fetch:", `${API_URL}${endpoint}`);
  // Make the fetch request
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options, // Spread any custom options like method, body, etc.
    headers, // Use the headers we constructed
  });

  // Handle non-successful responses
  if (!response.ok) {
    // Try to parse the error message from the backend, otherwise use a default
    try {
      const errorData = await response.json();
      throw new Error(errorData.message || "An API error occurred");
    } catch (e) {
      // If parsing the error as JSON fails, use the status text.
      throw new Error(e.message || `API request failed with status: ${response.status}`);
    }
  }

  // For DELETE requests that return 204 No Content, there's no body to process
  if (response.status === 204) {
    return null;
  }

  // Handle different response types based on the 'responseType' parameter
  switch (responseType) {
    case "blob":
      return response.blob();
    case "text":
      return response.text();
    case "json":
    default:
      return response.json();
  }
};

export default apiClient;
