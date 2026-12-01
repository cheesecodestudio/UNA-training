import assert from "node:assert/strict";
import test from "node:test";
import { mensajeError } from "../src/api.ts";

test("muestra el motivo de una reserva rechazada y admite errores sin JSON", async () => {
  const conflicto = Response.json({ codigo: "CONFLICTO", mensaje: "El equipo está ocupado." }, { status: 409 });
  assert.equal(await mensajeError(conflicto, "No se pudo reservar"), "El equipo está ocupado.");

  const indisponible = new Response("Servicio temporalmente inactivo", { status: 503 });
  assert.equal(await mensajeError(indisponible, "No se pudo reservar"), "No se pudo reservar (503).");
});
