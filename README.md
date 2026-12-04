# CotizaPro — Laboratorio

PWA para pequeños negocios que elaboran productos por encargo. Primera prueba enfocada en repostería.

## Versión 0.1

- Calculadora de costos, merma y utilidad sobre costo.
- Precio sugerido y costo por porción.
- Registro de anticipo, saldo y fecha de entrega.
- Guardado local de hasta cinco pedidos.
- Compartir cotizaciones mediante el menú nativo del dispositivo o copiar el texto.
- Exportación de respaldo JSON.
- Manifiesto PWA y caché básica para uso sin conexión.

## Ejecutar localmente

Abrir mediante un servidor HTTP local. Para probar instalación y service worker, no usar `file://`.

## Publicación de laboratorio

La rama de trabajo es `desarrollo`. No se debe considerar esta versión lista para clientes hasta completar pruebas en iPhone, Android y escritorio.

## Limitaciones conocidas

- Los pedidos permanecen en el almacenamiento local del navegador/dispositivo.
- Borrar los datos del navegador puede eliminar pedidos; exportar respaldos periódicamente.
- No hay cuentas, sincronización en la nube, pagos ni anuncios.
- El límite de cinco pedidos es una regla demostrativa del plan gratuito, pendiente de validación comercial.
- El precio sugerido utiliza un porcentaje agregado al costo (markup), no margen sobre precio de venta.

## Identidad

Estilo cálido y creativo: café, terracota, crema y verde suave. Interfaz en español mexicano, con controles sencillos y diseño adaptable.