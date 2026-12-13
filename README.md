# Front End - Angular Foro

# Exp3_S8 y EFT_S9
Actividad Sumativa 3: Presentando el desarrollo FullStack Final y Evaluación final Transversal


## Tecnologías
- Angular
- TypeScript
- Bootstrap
- Spring Boot (API REST)
- JWT para autenticación

## Funcionalidades
- Inicio de sesión y registro de usuarios.
- Visualización de publicaciones.
- Consulta del detalle de cada publicación.
- Publicación de comentarios y respuestas.


## Ejecución local

Para ejecutar el proyecto en un entorno local:

**1. Instalar dependencias**

```bash
npm install
```

**2. Iniciar el servidor de desarrollo**

```bash
ng serve
```

**3. Acceder desde el navegador**

```text
http://localhost:4200
```

> Esta configuración corresponde únicamente a la ejecución local del proyecto.


## Ejecución con Docker

Con Docker Desktop iniciado, ejecutar:

```bash
docker compose build --no-cache
docker compose up -d
```

## Ejecución de pruebas unitarias
```bash
ng test
# o revisando la cobertura:
ng test --watch=false --coverage
```

