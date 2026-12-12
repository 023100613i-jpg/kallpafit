-- CreateTable
CREATE TABLE "Rol" (
    "id_rol" SERIAL NOT NULL,
    "nombre" VARCHAR(50) NOT NULL,

    CONSTRAINT "Rol_pkey" PRIMARY KEY ("id_rol")
);

-- CreateTable
CREATE TABLE "Usuario" (
    "id_usuario" SERIAL NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "apellido" VARCHAR(100) NOT NULL,
    "email" VARCHAR(150) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "id_rol" INTEGER NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id_usuario")
);

-- CreateTable
CREATE TABLE "Biotipo" (
    "id_biotipo" SERIAL NOT NULL,
    "nombre" VARCHAR(50) NOT NULL,
    "descripcion" VARCHAR(250) NOT NULL,
    "caracteristicas" TEXT NOT NULL,
    "imagen_url" VARCHAR(255) NOT NULL,

    CONSTRAINT "Biotipo_pkey" PRIMARY KEY ("id_biotipo")
);

-- CreateTable
CREATE TABLE "Nivel" (
    "id_nivel" SERIAL NOT NULL,
    "nombre" VARCHAR(30) NOT NULL,
    "meses_minimos" INTEGER NOT NULL,
    "descripcion" VARCHAR(200) NOT NULL,

    CONSTRAINT "Nivel_pkey" PRIMARY KEY ("id_nivel")
);

-- CreateTable
CREATE TABLE "PerfilFitness" (
    "id_perfil" SERIAL NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "genero" VARCHAR(10) NOT NULL,
    "edad" INTEGER NOT NULL,
    "ocupacion" VARCHAR(80),
    "presupuesto_mensual" DECIMAL(8,2) NOT NULL,
    "disponibilidad" VARCHAR(20) NOT NULL,
    "estatura_cm" DECIMAL(5,1) NOT NULL,
    "peso_kg" DECIMAL(5,1) NOT NULL,
    "zona_muscular" VARCHAR(50) NOT NULL,
    "meses_progreso" INTEGER NOT NULL DEFAULT 0,
    "id_biotipo" INTEGER NOT NULL,
    "id_nivel" INTEGER NOT NULL,
    "imc" DECIMAL(4,2) NOT NULL,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PerfilFitness_pkey" PRIMARY KEY ("id_perfil")
);

-- CreateTable
CREATE TABLE "Gimnasio" (
    "id_gimnasio" SERIAL NOT NULL,
    "nombre" VARCHAR(120) NOT NULL,
    "direccion" VARCHAR(200) NOT NULL,
    "ciudad" VARCHAR(80) NOT NULL,
    "latitud" DECIMAL(9,6) NOT NULL,
    "longitud" DECIMAL(9,6) NOT NULL,
    "categoria_precio" VARCHAR(20) NOT NULL,
    "precio_mensual" DECIMAL(8,2) NOT NULL,
    "horario" VARCHAR(150) NOT NULL,
    "tiene_app_propia" BOOLEAN NOT NULL DEFAULT false,
    "calificacion_promedio" DECIMAL(3,2) NOT NULL DEFAULT 0,
    "descripcion" TEXT NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Gimnasio_pkey" PRIMARY KEY ("id_gimnasio")
);

-- CreateTable
CREATE TABLE "Maquina" (
    "id_maquina" SERIAL NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" VARCHAR(200) NOT NULL,

    CONSTRAINT "Maquina_pkey" PRIMARY KEY ("id_maquina")
);

-- CreateTable
CREATE TABLE "GimnasioMaquina" (
    "id_gimnasio" INTEGER NOT NULL,
    "id_maquina" INTEGER NOT NULL,
    "es_exclusiva" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "GimnasioMaquina_pkey" PRIMARY KEY ("id_gimnasio","id_maquina")
);

-- CreateTable
CREATE TABLE "Promocion" (
    "id_promocion" SERIAL NOT NULL,
    "id_gimnasio" INTEGER NOT NULL,
    "descripcion" VARCHAR(200) NOT NULL,
    "edad_min" INTEGER,
    "edad_max" INTEGER,
    "descuento_porcentaje" DECIMAL(5,2) NOT NULL,
    "fecha_inicio" DATE NOT NULL,
    "fecha_fin" DATE NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Promocion_pkey" PRIMARY KEY ("id_promocion")
);

-- CreateTable
CREATE TABLE "Entrenador" (
    "id_entrenador" SERIAL NOT NULL,
    "id_gimnasio" INTEGER NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "especialidad" VARCHAR(100) NOT NULL,
    "descripcion" VARCHAR(250) NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Entrenador_pkey" PRIMARY KEY ("id_entrenador")
);

-- CreateTable
CREATE TABLE "Calificacion" (
    "id_calificacion" SERIAL NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "id_gimnasio" INTEGER NOT NULL,
    "puntaje" INTEGER NOT NULL,
    "comentario" VARCHAR(250),
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Calificacion_pkey" PRIMARY KEY ("id_calificacion")
);

-- CreateTable
CREATE TABLE "Visita" (
    "id_visita" SERIAL NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "id_gimnasio" INTEGER NOT NULL,
    "fecha_hora" TIMESTAMP(3) NOT NULL,
    "estado" VARCHAR(20) NOT NULL DEFAULT 'Pendiente',

    CONSTRAINT "Visita_pkey" PRIMARY KEY ("id_visita")
);

-- CreateTable
CREATE TABLE "Tienda" (
    "id_tienda" SERIAL NOT NULL,
    "nombre" VARCHAR(120) NOT NULL,
    "direccion" VARCHAR(200) NOT NULL,
    "ciudad" VARCHAR(80) NOT NULL,
    "latitud" DECIMAL(9,6) NOT NULL,
    "longitud" DECIMAL(9,6) NOT NULL,
    "calificacion_promedio" DECIMAL(3,2) NOT NULL DEFAULT 0,
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Tienda_pkey" PRIMARY KEY ("id_tienda")
);

-- CreateTable
CREATE TABLE "Producto" (
    "id_producto" SERIAL NOT NULL,
    "id_tienda" INTEGER NOT NULL,
    "id_biotipo" INTEGER,
    "id_nivel" INTEGER,
    "nombre" VARCHAR(150) NOT NULL,
    "tipo" VARCHAR(20) NOT NULL,
    "descripcion" TEXT NOT NULL,
    "precio" DECIMAL(8,2) NOT NULL,
    "en_oferta" BOOLEAN NOT NULL DEFAULT false,
    "precio_oferta" DECIMAL(8,2),
    "calorias" INTEGER,
    "dosis_recomendada" VARCHAR(200),
    "genero_destino" VARCHAR(10) NOT NULL,
    "codigo_barras" VARCHAR(30),
    "unidades_vendidas" INTEGER NOT NULL DEFAULT 0,
    "veces_consultado" INTEGER NOT NULL DEFAULT 0,
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Producto_pkey" PRIMARY KEY ("id_producto")
);

-- CreateTable
CREATE TABLE "Rutina" (
    "id_rutina" SERIAL NOT NULL,
    "id_biotipo" INTEGER NOT NULL,
    "id_nivel" INTEGER NOT NULL,
    "nombre" VARCHAR(120) NOT NULL,
    "dias_semana" INTEGER NOT NULL,
    "genero_destino" VARCHAR(10) NOT NULL,
    "objetivo" VARCHAR(50) NOT NULL,
    "contenido" TEXT NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Rutina_pkey" PRIMARY KEY ("id_rutina")
);

-- CreateTable
CREATE TABLE "Tutorial" (
    "id_tutorial" SERIAL NOT NULL,
    "id_nivel" INTEGER NOT NULL,
    "titulo" VARCHAR(150) NOT NULL,
    "tipo" VARCHAR(20) NOT NULL,
    "contenido" TEXT NOT NULL,
    "url_video" VARCHAR(255),
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Tutorial_pkey" PRIMARY KEY ("id_tutorial")
);

-- CreateTable
CREATE TABLE "Competencia" (
    "id_competencia" SERIAL NOT NULL,
    "id_nivel_minimo" INTEGER NOT NULL,
    "nombre" VARCHAR(150) NOT NULL,
    "descripcion" TEXT NOT NULL,
    "ciudad" VARCHAR(80) NOT NULL,
    "fecha_evento" DATE NOT NULL,
    "categoria" VARCHAR(50) NOT NULL,
    "meses_requeridos" INTEGER NOT NULL DEFAULT 5,
    "requisitos" TEXT NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Competencia_pkey" PRIMARY KEY ("id_competencia")
);

-- CreateIndex
CREATE UNIQUE INDEX "Rol_nombre_key" ON "Rol"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Biotipo_nombre_key" ON "Biotipo"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Nivel_nombre_key" ON "Nivel"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "PerfilFitness_id_usuario_key" ON "PerfilFitness"("id_usuario");

-- CreateIndex
CREATE UNIQUE INDEX "Calificacion_id_usuario_id_gimnasio_key" ON "Calificacion"("id_usuario", "id_gimnasio");

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_id_rol_fkey" FOREIGN KEY ("id_rol") REFERENCES "Rol"("id_rol") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PerfilFitness" ADD CONSTRAINT "PerfilFitness_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "Usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PerfilFitness" ADD CONSTRAINT "PerfilFitness_id_biotipo_fkey" FOREIGN KEY ("id_biotipo") REFERENCES "Biotipo"("id_biotipo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PerfilFitness" ADD CONSTRAINT "PerfilFitness_id_nivel_fkey" FOREIGN KEY ("id_nivel") REFERENCES "Nivel"("id_nivel") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GimnasioMaquina" ADD CONSTRAINT "GimnasioMaquina_id_gimnasio_fkey" FOREIGN KEY ("id_gimnasio") REFERENCES "Gimnasio"("id_gimnasio") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GimnasioMaquina" ADD CONSTRAINT "GimnasioMaquina_id_maquina_fkey" FOREIGN KEY ("id_maquina") REFERENCES "Maquina"("id_maquina") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Promocion" ADD CONSTRAINT "Promocion_id_gimnasio_fkey" FOREIGN KEY ("id_gimnasio") REFERENCES "Gimnasio"("id_gimnasio") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Entrenador" ADD CONSTRAINT "Entrenador_id_gimnasio_fkey" FOREIGN KEY ("id_gimnasio") REFERENCES "Gimnasio"("id_gimnasio") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Calificacion" ADD CONSTRAINT "Calificacion_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "Usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Calificacion" ADD CONSTRAINT "Calificacion_id_gimnasio_fkey" FOREIGN KEY ("id_gimnasio") REFERENCES "Gimnasio"("id_gimnasio") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Visita" ADD CONSTRAINT "Visita_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "Usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Visita" ADD CONSTRAINT "Visita_id_gimnasio_fkey" FOREIGN KEY ("id_gimnasio") REFERENCES "Gimnasio"("id_gimnasio") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Producto" ADD CONSTRAINT "Producto_id_tienda_fkey" FOREIGN KEY ("id_tienda") REFERENCES "Tienda"("id_tienda") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Producto" ADD CONSTRAINT "Producto_id_biotipo_fkey" FOREIGN KEY ("id_biotipo") REFERENCES "Biotipo"("id_biotipo") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Producto" ADD CONSTRAINT "Producto_id_nivel_fkey" FOREIGN KEY ("id_nivel") REFERENCES "Nivel"("id_nivel") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rutina" ADD CONSTRAINT "Rutina_id_biotipo_fkey" FOREIGN KEY ("id_biotipo") REFERENCES "Biotipo"("id_biotipo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rutina" ADD CONSTRAINT "Rutina_id_nivel_fkey" FOREIGN KEY ("id_nivel") REFERENCES "Nivel"("id_nivel") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tutorial" ADD CONSTRAINT "Tutorial_id_nivel_fkey" FOREIGN KEY ("id_nivel") REFERENCES "Nivel"("id_nivel") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Competencia" ADD CONSTRAINT "Competencia_id_nivel_minimo_fkey" FOREIGN KEY ("id_nivel_minimo") REFERENCES "Nivel"("id_nivel") ON DELETE RESTRICT ON UPDATE CASCADE;
