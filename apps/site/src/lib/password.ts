// Password rules for sign-up and sign-in. Never log a password.
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;
export const passwordOk = (password: string) => password.length >= PASSWORD_MIN && password.length <= PASSWORD_MAX;
