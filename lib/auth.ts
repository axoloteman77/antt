// Login básico (demo). En producción usa variables de entorno y contraseñas cifradas.
export const USER = process.env.ADMIN_USER ?? "admin";
export const PASS = process.env.ADMIN_PASS ?? "admin123";
export const TOKEN = process.env.ADMIN_TOKEN ?? "1808bbd87b77e6642261fdbf9305beaa73213fd6ed3038c1";
