export const environment = {
  production: false,
  apiUrl: 'https://localhost:5000/api',
  auth: {
    google: {
      clientId: '58264554990-3l8guvi826gf06paoff9ha9t81h1is5i.apps.googleusercontent.com',
      // Make sure this client ID is authorized for localhost in Google Cloud Console
      // Authorized JavaScript origins should include:
      // http://localhost:4200 for frontend, and http://localhost:5000 for backend.
    }
  }
};