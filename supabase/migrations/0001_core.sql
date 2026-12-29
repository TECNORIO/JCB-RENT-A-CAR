-- 0001_core.sql — gerado a partir de docs/03-modelo-de-dados.md

create extension if not exists btree_gist;
create extension if not exists pg_cron;
create extension if not exists pg_net;
create extension if not exists pgcrypto;

create schema if not exists core;
create schema if not exists b2b;
create schema if not exists rfq;
create schema if not exists mart;

create type core.vehicle_status as enum ('disponivel','reservada','alugada','devolvida','em_limpeza','manutencao','vendida');
create type core.booking_status as enum ('rascunho','pendente_pagamento','pendente_aprovacao','confirmada','em_curso','concluida','cancelada','no_show');
create type core.vehicle_segment as enum ('ligeiro','comercial');
create type core.pickup_kind as enum ('balcao','morada','quiosque');
create type core.payment_mode as enum ('online_total','online_50','balcao_total');
create type core.payment_kind as enum ('pagamento','caucao','saldo_balcao','reembolso','prolongamento');
create type core.payment_status as enum ('pendente','autorizado','capturado','falhado','reembolsado','cancelado');
create type core.contract_status as enum ('gerado','enviado','assinado','anulado');
create type core.contract_kind as enum ('novo','adenda_prolongamento','com_condutor','longa_duracao');
create type core.kyc_status as enum ('pendente','validado','recusado');
create type core.user_role as enum ('cliente','gerente','balcao','operacoes','financeiro','empresa_gestor','empresa_condutor','seguradora','oficina','motorista');
create type core.channel as enum ('site','whatsapp','email','telefone','balcao','ota','api','b2b');
create type core.origin as enum ('manual','pricing_engine','import','ai');
