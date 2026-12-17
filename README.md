# anglard.com

Sitio de Jorge Anglard Consultor. HTML estático, sin framework ni paso de build.

- `index.html`: landing (servicios, enfoque, publicaciones, contacto).
- `aviso-de-privacidad.html`: aviso de privacidad (borrador, pendiente de revisión legal).

Se despliega en Vercel desde la rama `main`.

## Formulario de contacto

`api/contact.js` es una función de Vercel que reenvía cada solicitud por correo con [Resend](https://resend.com).
Variables de entorno en Vercel:

- `RESEND_API_KEY`: llave de la cuenta de Resend.
- `CONTACT_TO`: a dónde llegan las solicitudes (jorge@anglard.com).
- `CONTACT_FROM` (opcional): remitente, por ejemplo `Sitio anglard.com <sitio@anglard.com>` una vez verificado el dominio en Resend.

Sin esas variables el formulario responde que no pudo enviar y muestra correo y WhatsApp como alternativa.
