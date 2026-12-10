-- ============================================================================
-- Arréglalo Ya · Esquema reproducible de la base de datos
-- ============================================================================
-- Generado desde PostgreSQL 19 real (TypeORM 1.1.2, synchronize: false en la app).
-- Contiene las 16 tablas del sistema, tipos ENUM, PK, FK, UNIQUE e índices.
-- Ejecutar sobre una base vacía:
--   psql -h localhost -U postgres -d arreglalo_ya_db -f db/schema.sql
-- o, desde backend/:
--   npm run db:setup
--
-- El bloque de limpieza elimina y recrea las tablas del proyecto para que el
-- script sea re-ejecutable; no toca tablas ajenas a Arréglalo Ya.
-- ============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;

-- Limpieza idempotente (solo objetos de Arréglalo Ya).
DROP TABLE IF EXISTS public.calificacion CASCADE;
DROP TABLE IF EXISTS public.cliente_conflictivo CASCADE;
DROP TABLE IF EXISTS public.cuenta_bancaria CASCADE;
DROP TABLE IF EXISTS public.devolucion CASCADE;
DROP TABLE IF EXISTS public.documento CASCADE;
DROP TABLE IF EXISTS public.historial_estado CASCADE;
DROP TABLE IF EXISTS public.oferta CASCADE;
DROP TABLE IF EXISTS public.pago CASCADE;
DROP TABLE IF EXISTS public.perfil_trabajador CASCADE;
DROP TABLE IF EXISTS public.precio CASCADE;
DROP TABLE IF EXISTS public.reclamo CASCADE;
DROP TABLE IF EXISTS public.solicitud CASCADE;
DROP TABLE IF EXISTS public.suspension CASCADE;
DROP TABLE IF EXISTS public.trabajador_zona CASCADE;
DROP TABLE IF EXISTS public.usuario CASCADE;
DROP TABLE IF EXISTS public.zona CASCADE;
DROP TYPE IF EXISTS public.documento_estado_enum CASCADE;
DROP TYPE IF EXISTS public.historial_estado_estado_enum CASCADE;
DROP TYPE IF EXISTS public.oferta_estado_enum CASCADE;
DROP TYPE IF EXISTS public.pago_estado_qr_enum CASCADE;
DROP TYPE IF EXISTS public.perfil_trabajador_especialidades_enum CASCADE;
DROP TYPE IF EXISTS public.perfil_trabajador_estado_enum CASCADE;
DROP TYPE IF EXISTS public.precio_tipo_enum CASCADE;
DROP TYPE IF EXISTS public.reclamo_estado_enum CASCADE;
DROP TYPE IF EXISTS public.solicitud_especialidad_enum CASCADE;
DROP TYPE IF EXISTS public.solicitud_estado_enum CASCADE;
DROP TYPE IF EXISTS public.usuario_estado_enum CASCADE;

CREATE TYPE public.documento_estado_enum AS ENUM (
    'PENDIENTE',
    'APROBADO',
    'RECHAZADO',
    'REQUIERE_DATOS'
);

CREATE TYPE public.historial_estado_estado_enum AS ENUM (
    'PUBLICADA',
    'CON_OFERTAS',
    'PENDIENTE_PAGO',
    'CONFIRMADA',
    'EN_PROGRESO',
    'TERMINADA_TRABAJADOR',
    'FINALIZADA',
    'ANULADA',
    'CANCELADA'
);

CREATE TYPE public.oferta_estado_enum AS ENUM (
    'ENVIADA',
    'ELEGIDA',
    'CERRADA',
    'RECHAZADA'
);

CREATE TYPE public.pago_estado_qr_enum AS ENUM (
    'PENDIENTE',
    'PAGADO',
    'VENCIDO',
    'DEVUELTO'
);

CREATE TYPE public.perfil_trabajador_especialidades_enum AS ENUM (
    'PLOMERIA',
    'ALBANILERIA',
    'ELECTRICIDAD',
    'ELECTRODOMESTICOS'
);

CREATE TYPE public.perfil_trabajador_estado_enum AS ENUM (
    'PENDIENTE',
    'ACTIVO',
    'PAUSADO',
    'SUSPENDIDO',
    'BAJA'
);

CREATE TYPE public.precio_tipo_enum AS ENUM (
    'PREVIO',
    'FINAL',
    'INCREMENTO'
);

CREATE TYPE public.reclamo_estado_enum AS ENUM (
    'ABIERTO',
    'RESPONDIDO',
    'EN_REVISION_SUPERVISOR',
    'RESUELTO',
    'FALTA_TRABAJADOR',
    'RECHAZADO'
);

CREATE TYPE public.solicitud_especialidad_enum AS ENUM (
    'PLOMERIA',
    'ALBANILERIA',
    'ELECTRICIDAD',
    'ELECTRODOMESTICOS'
);

CREATE TYPE public.solicitud_estado_enum AS ENUM (
    'PUBLICADA',
    'CON_OFERTAS',
    'PENDIENTE_PAGO',
    'CONFIRMADA',
    'EN_PROGRESO',
    'TERMINADA_TRABAJADOR',
    'FINALIZADA',
    'ANULADA',
    'CANCELADA'
);

CREATE TYPE public.usuario_estado_enum AS ENUM (
    'ACTIVO',
    'BLOQUEADO',
    'ANONIMIZADO'
);

CREATE TABLE public.calificacion (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    solicitud_id uuid NOT NULL,
    autor_id uuid NOT NULL,
    destinatario_id uuid NOT NULL,
    estrellas integer NOT NULL,
    calidad integer,
    puntualidad integer,
    trato integer,
    precio_justo integer,
    comentario text,
    respuesta_trabajador text,
    fecha date NOT NULL
);

CREATE TABLE public.cliente_conflictivo (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    cliente_id uuid NOT NULL,
    reportes_acumulados integer NOT NULL,
    motivo text NOT NULL,
    registrado_por uuid,
    fecha_registro timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.cuenta_bancaria (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    usuario_id uuid NOT NULL,
    banco character varying(100) NOT NULL,
    numero_cuenta_cifrado text NOT NULL,
    titular character varying(150) NOT NULL
);

CREATE TABLE public.devolucion (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    pago_id uuid NOT NULL,
    motivo text NOT NULL,
    monto numeric(10,2) NOT NULL,
    fecha_limite date NOT NULL,
    estado character varying(30) DEFAULT 'PENDIENTE'::character varying NOT NULL
);

CREATE TABLE public.documento (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    trabajador_id uuid NOT NULL,
    tipo character varying(50) NOT NULL,
    archivo_privado_url text NOT NULL,
    estado public.documento_estado_enum NOT NULL,
    motivo_rechazo text,
    revisado_por uuid,
    vence_en date,
    fecha_carga timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.historial_estado (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    solicitud_id uuid NOT NULL,
    estado public.historial_estado_estado_enum NOT NULL,
    usuario_id uuid NOT NULL,
    fecha_hora timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.oferta (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    solicitud_id uuid NOT NULL,
    trabajador_id uuid NOT NULL,
    precio_estimado numeric(12,2) NOT NULL,
    costo_transporte numeric(12,2) NOT NULL,
    fecha_propuesta timestamp without time zone NOT NULL,
    mensaje text,
    estado public.oferta_estado_enum NOT NULL,
    creada_en timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.pago (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    solicitud_id uuid NOT NULL,
    precio_total_acordado numeric(10,2) NOT NULL,
    pago_inicial_25 numeric(10,2) NOT NULL,
    parte_trabajador_20 numeric(10,2) NOT NULL,
    comision_5 numeric(10,2) NOT NULL,
    saldo_75 numeric(10,2) NOT NULL,
    codigo_qr_data text,
    qr_vence_en timestamp without time zone,
    estado_qr public.pago_estado_qr_enum DEFAULT 'PENDIENTE'::public.pago_estado_qr_enum NOT NULL,
    ya_pague_cliente boolean DEFAULT false NOT NULL,
    fecha_ya_pague timestamp without time zone,
    saldo_75_confirmado_trabajador boolean DEFAULT false NOT NULL,
    fecha_confirmacion_trabajador timestamp without time zone,
    transferido_al_trabajador boolean DEFAULT false NOT NULL,
    comprobante_transferencia text
);

CREATE TABLE public.perfil_trabajador (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    usuario_id uuid NOT NULL,
    especialidades public.perfil_trabajador_especialidades_enum[] NOT NULL,
    horarios character varying(200),
    precios_estimados jsonb NOT NULL,
    nivel_verificacion integer NOT NULL,
    promedio numeric(3,2) NOT NULL,
    trabajos_completados integer NOT NULL,
    acepto_contrato_digital boolean NOT NULL,
    estado public.perfil_trabajador_estado_enum NOT NULL,
    fecha_pausa timestamp without time zone,
    vence_antecedentes date
);

CREATE TABLE public.precio (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    solicitud_id uuid NOT NULL,
    tipo public.precio_tipo_enum NOT NULL,
    monto numeric(10,2) NOT NULL,
    motivo text,
    foto_evidencia_url text,
    aprobado_cliente boolean,
    fecha timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.reclamo (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    solicitud_id uuid NOT NULL,
    motivo text NOT NULL,
    evidencia_fotos text[] NOT NULL,
    respuesta_trabajador text,
    estado public.reclamo_estado_enum DEFAULT 'ABIERTO'::public.reclamo_estado_enum NOT NULL,
    resolucion_supervisor text,
    fecha_apertura timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.solicitud (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    cliente_id uuid NOT NULL,
    trabajador_confirmado_id uuid,
    zona_id integer NOT NULL,
    especialidad public.solicitud_especialidad_enum NOT NULL,
    tipo_problema character varying(100) NOT NULL,
    descripcion text NOT NULL,
    fotos_urls text[] NOT NULL,
    direccion_oculta text NOT NULL,
    fecha_cita_preferida timestamp without time zone NOT NULL,
    urgente boolean NOT NULL,
    estado public.solicitud_estado_enum NOT NULL,
    creada_en timestamp without time zone DEFAULT now() NOT NULL,
    vence_en timestamp without time zone NOT NULL,
    entro_al_tope timestamp without time zone,
    cerrada_en timestamp without time zone
);

CREATE TABLE public.suspension (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    trabajador_id uuid NOT NULL,
    numero_falta integer NOT NULL,
    dias_fibonacci integer NOT NULL,
    motivo text NOT NULL,
    aplicada_por uuid,
    inicio timestamp without time zone DEFAULT now() NOT NULL,
    fin timestamp without time zone NOT NULL
);

CREATE TABLE public.trabajador_zona (
    trabajador_id uuid NOT NULL,
    zona_id integer NOT NULL
);

CREATE TABLE public.usuario (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    nombre_completo character varying(150) NOT NULL,
    telefono character varying(20) NOT NULL,
    password_hash character varying NOT NULL,
    roles text[] NOT NULL,
    estado public.usuario_estado_enum NOT NULL,
    intentos_fallidos integer NOT NULL,
    bloqueado_hasta timestamp without time zone,
    acepto_terminos boolean NOT NULL,
    fecha_registro timestamp without time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.zona (
    id integer NOT NULL,
    nombre character varying(50) NOT NULL,
    otb character varying(100) NOT NULL,
    municipio character varying(100) NOT NULL,
    zonas_vecinas text[] NOT NULL
);

CREATE SEQUENCE public.zona_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.zona_id_seq OWNED BY public.zona.id;

ALTER TABLE ONLY public.zona ALTER COLUMN id SET DEFAULT nextval('public.zona_id_seq'::regclass);

ALTER TABLE ONLY public.calificacion
    ADD CONSTRAINT pk_calificacion PRIMARY KEY (id);

ALTER TABLE ONLY public.cliente_conflictivo
    ADD CONSTRAINT pk_cliente_conflictivo PRIMARY KEY (id);

ALTER TABLE ONLY public.cuenta_bancaria
    ADD CONSTRAINT pk_cuenta_bancaria PRIMARY KEY (id);

ALTER TABLE ONLY public.devolucion
    ADD CONSTRAINT pk_devolucion PRIMARY KEY (id);

ALTER TABLE ONLY public.documento
    ADD CONSTRAINT pk_documento PRIMARY KEY (id);

ALTER TABLE ONLY public.historial_estado
    ADD CONSTRAINT pk_historial_estado PRIMARY KEY (id);

ALTER TABLE ONLY public.oferta
    ADD CONSTRAINT pk_oferta PRIMARY KEY (id);

ALTER TABLE ONLY public.pago
    ADD CONSTRAINT pk_pago PRIMARY KEY (id);

ALTER TABLE ONLY public.perfil_trabajador
    ADD CONSTRAINT pk_perfil_trabajador PRIMARY KEY (id);

ALTER TABLE ONLY public.precio
    ADD CONSTRAINT pk_precio PRIMARY KEY (id);

ALTER TABLE ONLY public.reclamo
    ADD CONSTRAINT pk_reclamo PRIMARY KEY (id);

ALTER TABLE ONLY public.solicitud
    ADD CONSTRAINT pk_solicitud PRIMARY KEY (id);

ALTER TABLE ONLY public.suspension
    ADD CONSTRAINT pk_suspension PRIMARY KEY (id);

ALTER TABLE ONLY public.trabajador_zona
    ADD CONSTRAINT pk_trabajador_zona PRIMARY KEY (trabajador_id, zona_id);

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT pk_usuario PRIMARY KEY (id);

ALTER TABLE ONLY public.zona
    ADD CONSTRAINT pk_zona PRIMARY KEY (id);

ALTER TABLE ONLY public.cliente_conflictivo
    ADD CONSTRAINT uq_cliente_conflictivo_cliente_id UNIQUE (cliente_id);

ALTER TABLE ONLY public.cuenta_bancaria
    ADD CONSTRAINT uq_cuenta_bancaria_usuario_id UNIQUE (usuario_id);

ALTER TABLE ONLY public.devolucion
    ADD CONSTRAINT uq_devolucion_pago_id UNIQUE (pago_id);

ALTER TABLE ONLY public.pago
    ADD CONSTRAINT uq_pago_solicitud_id UNIQUE (solicitud_id);

ALTER TABLE ONLY public.perfil_trabajador
    ADD CONSTRAINT uq_perfil_trabajador_usuario_id UNIQUE (usuario_id);

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT uq_usuario_telefono UNIQUE (telefono);

CREATE INDEX idx_calificacion_autor ON public.calificacion USING btree (autor_id);

CREATE INDEX idx_calificacion_destinatario ON public.calificacion USING btree (destinatario_id);

CREATE INDEX idx_calificacion_solicitud ON public.calificacion USING btree (solicitud_id);

CREATE INDEX idx_documento_trabajador ON public.documento USING btree (trabajador_id, estado);

CREATE INDEX idx_historial_solicitud ON public.historial_estado USING btree (solicitud_id);

CREATE INDEX idx_oferta_estado ON public.oferta USING btree (estado);

CREATE INDEX idx_oferta_solicitud ON public.oferta USING btree (solicitud_id);

CREATE INDEX idx_oferta_trabajador ON public.oferta USING btree (trabajador_id);

CREATE INDEX idx_pago_estado_qr ON public.pago USING btree (estado_qr);

CREATE INDEX idx_reclamo_estado ON public.reclamo USING btree (estado);

CREATE INDEX idx_reclamo_solicitud ON public.reclamo USING btree (solicitud_id);

CREATE INDEX idx_solicitud_cliente ON public.solicitud USING btree (cliente_id);

CREATE INDEX idx_solicitud_disponibles ON public.solicitud USING btree (estado, urgente, creada_en);

CREATE INDEX idx_solicitud_estado ON public.solicitud USING btree (estado);

CREATE INDEX idx_solicitud_trabajador ON public.solicitud USING btree (trabajador_confirmado_id);

CREATE INDEX idx_solicitud_zona ON public.solicitud USING btree (zona_id);

CREATE INDEX idx_suspension_trabajador ON public.suspension USING btree (trabajador_id);

CREATE INDEX idx_trabajador_zona_zona ON public.trabajador_zona USING btree (zona_id);

ALTER TABLE ONLY public.calificacion
    ADD CONSTRAINT fk_calificacion_autor_id FOREIGN KEY (autor_id) REFERENCES public.usuario(id);

ALTER TABLE ONLY public.calificacion
    ADD CONSTRAINT fk_calificacion_destinatario_id FOREIGN KEY (destinatario_id) REFERENCES public.usuario(id);

ALTER TABLE ONLY public.calificacion
    ADD CONSTRAINT fk_calificacion_solicitud_id FOREIGN KEY (solicitud_id) REFERENCES public.solicitud(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.cliente_conflictivo
    ADD CONSTRAINT fk_cliente_conflictivo_cliente_id FOREIGN KEY (cliente_id) REFERENCES public.usuario(id);

ALTER TABLE ONLY public.cuenta_bancaria
    ADD CONSTRAINT fk_cuenta_bancaria_usuario_id FOREIGN KEY (usuario_id) REFERENCES public.usuario(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.devolucion
    ADD CONSTRAINT fk_devolucion_pago_id FOREIGN KEY (pago_id) REFERENCES public.pago(id);

ALTER TABLE ONLY public.documento
    ADD CONSTRAINT fk_documento_revisado_por FOREIGN KEY (revisado_por) REFERENCES public.usuario(id);

ALTER TABLE ONLY public.documento
    ADD CONSTRAINT fk_documento_trabajador_id FOREIGN KEY (trabajador_id) REFERENCES public.perfil_trabajador(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.historial_estado
    ADD CONSTRAINT fk_historial_estado_solicitud_id FOREIGN KEY (solicitud_id) REFERENCES public.solicitud(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.historial_estado
    ADD CONSTRAINT fk_historial_estado_usuario_id FOREIGN KEY (usuario_id) REFERENCES public.usuario(id);

ALTER TABLE ONLY public.oferta
    ADD CONSTRAINT fk_oferta_solicitud_id FOREIGN KEY (solicitud_id) REFERENCES public.solicitud(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.oferta
    ADD CONSTRAINT fk_oferta_trabajador_id FOREIGN KEY (trabajador_id) REFERENCES public.perfil_trabajador(id);

ALTER TABLE ONLY public.pago
    ADD CONSTRAINT fk_pago_solicitud_id FOREIGN KEY (solicitud_id) REFERENCES public.solicitud(id);

ALTER TABLE ONLY public.perfil_trabajador
    ADD CONSTRAINT fk_perfil_trabajador_usuario_id FOREIGN KEY (usuario_id) REFERENCES public.usuario(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.precio
    ADD CONSTRAINT fk_precio_solicitud_id FOREIGN KEY (solicitud_id) REFERENCES public.solicitud(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.reclamo
    ADD CONSTRAINT fk_reclamo_solicitud_id FOREIGN KEY (solicitud_id) REFERENCES public.solicitud(id);

ALTER TABLE ONLY public.solicitud
    ADD CONSTRAINT fk_solicitud_cliente_id FOREIGN KEY (cliente_id) REFERENCES public.usuario(id);

ALTER TABLE ONLY public.solicitud
    ADD CONSTRAINT fk_solicitud_trabajador_confirmado_id FOREIGN KEY (trabajador_confirmado_id) REFERENCES public.perfil_trabajador(id);

ALTER TABLE ONLY public.solicitud
    ADD CONSTRAINT fk_solicitud_zona_id FOREIGN KEY (zona_id) REFERENCES public.zona(id);

ALTER TABLE ONLY public.suspension
    ADD CONSTRAINT fk_suspension_aplicada_por FOREIGN KEY (aplicada_por) REFERENCES public.usuario(id);

ALTER TABLE ONLY public.suspension
    ADD CONSTRAINT fk_suspension_trabajador_id FOREIGN KEY (trabajador_id) REFERENCES public.perfil_trabajador(id);

ALTER TABLE ONLY public.trabajador_zona
    ADD CONSTRAINT fk_trabajador_zona_trabajador_id FOREIGN KEY (trabajador_id) REFERENCES public.perfil_trabajador(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.trabajador_zona
    ADD CONSTRAINT fk_trabajador_zona_zona_id FOREIGN KEY (zona_id) REFERENCES public.zona(id) ON DELETE CASCADE;

COMMIT;
