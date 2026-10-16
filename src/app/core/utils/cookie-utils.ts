/**
 * @description Utilidades para la manipulación y persistencia de cookies seguras y compartidas
 * entre subdominios en la arquitectura multi-aplicación de ATS.
 */

/**
 * @description Calcula dinámicamente el dominio wildcard compartido (ej. .atssuite.com.ar o .ats.com)
 * para permitir que las cookies de sesión y tokens SSO sean accesibles entre aplicaciones satélites.
 * @returns Cadena con el dominio prefijado con punto (ej. '.atssuite.com') o undefined si la ejecución es local (localhost).
 */
export function getSharedDomain(): string | undefined {
  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return undefined; // En local no especificamos dominio para que lo asocie a localhost
  }
  const parts = hostname.split('.');
  if (parts.length >= 3) {
    const lastTwo = parts.slice(-2).join('.');
    const doubleSuffixes = ['com.ar', 'net.ar', 'org.ar', 'gob.ar', 'co.uk', 'org.uk', 'com.br', 'net.br'];
    if (doubleSuffixes.includes(lastTwo)) {
      return '.' + parts.slice(-3).join('.');
    }
  }
  if (parts.length >= 2) {
    return '.' + parts.slice(-2).join('.');
  }
  return undefined;
}

/**
 * @description Almacena o actualiza una cookie en el navegador con configuración SameSite=Lax.
 * @param name Nombre o clave identificadora de la cookie.
 * @param value Valor en texto plano o codificado a almacenar.
 * @param days Cantidad de días de vigencia antes de su expiración (opcional).
 * @param domain Dominio wildcard para el cual la cookie es válida (opcional).
 * @returns void
 */
export function setCookie(name: string, value: string, days?: number, domain?: string): void {
  let expires = "";
  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    expires = "; expires=" + date.toUTCString();
  }
  const domainString = domain ? `; domain=${domain}` : "";
  document.cookie = name + "=" + (value || "") + expires + "; path=/" + domainString + "; SameSite=Lax";
}

/**
 * @description Obtiene el valor de una cookie almacenada en el navegador según su clave.
 * @param name Nombre de la cookie a consultar.
 * @returns Cadena con el valor de la cookie encontrada o null si no existe.
 */
export function getCookie(name: string): string | null {
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  return null;
}

/**
 * @description Elimina una cookie del navegador forzando su fecha de expiración al pasado.
 * @param name Nombre de la cookie a revocar.
 * @param domain Dominio wildcard donde fue emitida (opcional).
 * @returns void
 */
export function deleteCookie(name: string, domain?: string): void {
  setCookie(name, "", -1, domain);
}
