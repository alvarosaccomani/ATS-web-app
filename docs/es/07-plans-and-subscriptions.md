# 7. Planes, Facturación y Suscripciones

La consola de **Suscripciones y Facturación** (`SubscriptionsTabComponent`) gestiona los contratos de servicio, renovaciones y el libro contable de transacciones para la empresa activa seleccionada.

---

## 1. Acceso y Reactividad de Tenancy

- **Ruta de Acceso**: `/user/backoffice-suite/subscriptions`
- **Comportamiento Reactivo**: Al estar vinculada al Signal `CompaniesService.activeCompany()`, la pantalla conmuta automáticamente las suscripciones y el historial de pagos según la empresa seleccionada en el menú superior.

---

## 2. Suscripciones Activas (`SubscriptionItem`)

El panel superior lista los planes contratados por el tenant:
- **Nombre de la Aplicación y Plan**: Identifica el servicio contratado y su categoría de características.
- **Vigencia y Renovación**: Expone la fecha de alta y la fecha de renovación pactada (`renewsat`).
- **Renovación Automática (`renew_auto`)**: Switch interactivo para activar o pausar el débito periódico recurrente.
- **Acción Cancelar Suscripción**: Permite rescindir la membresía al finalizar el ciclo vigente.

---

## 3. Modal de Alta de Nueva Suscripción (`subscribeForm`)

Pulsando el botón de contratación, se abre el modal para incorporar nuevos módulos al tenant:

1. **Selección de Aplicación (`app_uuid`)**: Lista las aplicaciones disponibles para suscripción.
2. **Selección de Plan (`pln_uuid`)**: Carga reactiva de los planes vigentes para la aplicación elegida, detallando precio y cupo de usuarios.
3. **Método de Pago y Referencia**: Especificación del comprobante de transacción o pasarela de pago.
4. **Impacto Inmediato**: Al confirmarse la suscripción, el Launcher de Aplicaciones habilita automáticamente el acceso para todos los miembros de la empresa.

---

## 4. Registro Histórico de Transacciones (`TransactionItem`)

El panel inferior mantiene la trazabilidad de todos los movimientos financieros:
- **Identificador**: Código único de transacción (`tr_uuid`).
- **Importe y Moneda**: Monto facturado.
- **Método de Pago**: Tarjeta, transferencia o pasarela.
- **Estado de Transacción**: Badge con código de color (`COMPLETED` en verde, `PENDING` en amarillo, `FAILED` en rojo).
- **Fecha y Hora**: Estampa temporal del registro.
