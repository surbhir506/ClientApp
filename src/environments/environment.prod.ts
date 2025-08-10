export const environment = {
  production: true,
  apiUrl: 'https://your-production-api-url.com/api',
  auth: {
    google: {
      clientId: '58264554990-3l8guvi826gf06paoff9ha9t81h1is5i.apps.googleusercontent.com',
      // Make sure this client ID is authorized for your production domain in Google Cloud Console
      // Authorized JavaScript origins should include your production domain
    }
  }
};