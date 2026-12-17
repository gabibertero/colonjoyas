# Colón Joyas

Estas indicaciones complementan las instrucciones personales de Gavi. Conservá el flujo de aprobación y las guías gavi-web, gavi-ux, gavi-motion y gavi-publicacion.

- Usá TASK.MD como lista única. Tomá una tarea por sesión y revisá sus dependencias. PLAN.md conserva el guion familiar. Antes de implementar una tarea no trivial, aplicá /plan de ECC y esperá aprobación.
- Antes de cerrar cada tarea, convocá un subagente independiente llamado verificador con el encargo de TASK.MD, sección «Encargo para el agente verificador». Usá un agente general si no hay un perfil específico. Dale el identificador, el diff y las rutas de prueba. Nunca delegues la aprobación al mismo agente que implementó.
- Ejecutá además la revisión code-reviewer de ECC y, cuando corresponda, security-reviewer. Si hay fallos, corregilos y pedí repetir el caso afectado. Si una revisión no está disponible, registrá el pendiente sin inventar un aprobado.
- Actualizá TASK.MD con evidencia, regenerá la demo si cambió su fuente y hacé un commit local por tarea con su identificador. No incluyas cambios ajenos. No publiques ni envíes mensajes por iniciativa propia. Recordá /clear al cerrar.
