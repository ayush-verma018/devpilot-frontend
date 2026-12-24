const TOKEN_KEY = "devpilot_access_token";

export const tokenStorage = {
  get: () => sessionStorage.getItem(TOKEN_KEY),

  set: (token: string) => {
    sessionStorage.setItem(TOKEN_KEY, token);
  },

  clear: () => {
    sessionStorage.removeItem(TOKEN_KEY);
  },
};
